import {
  clock,
  compute,
  draw,
  frameLoop,
  init,
  storage,
  surface,
  type FrameLoopHandle,
  type StorageBuffer,
} from "vgpu";

import debrisShader from "@/features/wreckage/shaders/debris.wgsl";
import fieldShader from "@/features/wreckage/shaders/field.wgsl";
import simulateShader from "@/features/wreckage/shaders/simulate.wgsl";
import type { TextSample } from "@/features/wreckage/utils/sample-text";

const CELL = 12;
const AMBIENT_FPS = 30;
const MAX_PARTICLES = 60_000;
const FLOATS_PER_PARTICLE = 8;
const REBUILD_AT = 2.6;
const REBUILT_AT = 5.3;
const FADE = 0.2;
const NO_FLOOR = [0, -1, 0, 0];

export type WreckOptions = {
  from: TextSample;
  to: TextSample;
  /** Where the blast starts, in page coordinates. */
  origin: [number, number];
  /** Boxes the debris can land on, in page coordinates. */
  floors: { left: number; right: number; top: number }[];
  /** The debris spells the new text: show the real one. */
  onRebuilt: () => void;
};

export type Engine = {
  readonly dpr: number;
  /** Resolves when the GPU goes away: driver reset, sleep, or our own dispose. */
  readonly lost: Promise<unknown>;
  setPointer: (x: number, y: number, active: boolean) => void;
  setVisible: (visible: boolean) => void;
  setFloor: (y: number) => void;
  wreck: (options: WreckOptions) => void;
  dispose: () => void;
};

const packParticles = ({ from, to }: Pick<WreckOptions, "from" | "to">) => {
  const count = Math.min(Math.max(from.count, to.count), MAX_PARTICLES);
  const data = new Float32Array(count * FLOATS_PER_PARTICLE);

  for (let i = 0; i < count; i++) {
    const a = (i % from.count) * 3;
    const b = (i % to.count) * 3;
    data.set(
      [
        from.data[a] ?? 0,
        from.data[a + 1] ?? 0,
        0,
        0,
        to.data[b] ?? 0,
        to.data[b + 1] ?? 0,
        // Spares, when one headline has more pixels than the other, stay invisible.
        i < from.count ? (from.data[a + 2] ?? 0) : 0,
        i < to.count ? (to.data[b + 2] ?? 0) : 0,
      ],
      i * FLOATS_PER_PARTICLE,
    );
  }

  return { count, data };
};

export const startEngine = async (
  canvas: HTMLCanvasElement,
): Promise<Engine> => {
  const gpu = await init({ powerPreference: "low-power" });
  const screen = surface(gpu, canvas, {
    alphaMode: "premultiplied",
    clearColor: [0, 0, 0, 0],
    dpr: [1, 2],
  });
  const time = clock(gpu);

  const field = draw(gpu, {
    shader: fieldShader,
    blend: "premultiplied",
    vertices: 4,
    geometry: { topology: "triangle-strip" },
    set: {
      field: {
        size: [1, 1],
        origin: [0, 0],
        pointer: [0, 0, 0],
        time: 0,
        blast: -1,
        cell: CELL,
        floor_y: 1,
      },
    },
  });

  const pointer = { x: 0, y: 0, strength: 0, active: false };
  let size: [number, number] = [1, 1];
  let dots = 0;
  let loop: FrameLoopHandle | undefined;
  let visible = true;
  let breaking: ReturnType<typeof createWreck> | undefined;
  let buffer: StorageBuffer | undefined;

  const measure = () => {
    size = [screen.size[0] / screen.dpr, screen.size[1] / screen.dpr];
    dots = Math.ceil(size[0] / CELL) * Math.ceil(size[1] / CELL);
    field.set({ field: { size } });
  };
  measure();
  screen.onResize(measure);
  await field.compile(screen);

  const createWreck = (options: WreckOptions) => {
    const { count, data } = packParticles(options);
    buffer ??= storage(gpu, MAX_PARTICLES * FLOATS_PER_PARTICLE * 4);
    buffer.write(data);

    const [a, b] = options.floors.map(({ left, right, top }) => [
      left,
      right,
      top,
      0,
    ]);
    const simulate = compute(gpu, simulateShader, {
      set: {
        particles: buffer,
        wreck: {
          size,
          origin: options.origin,
          floor_a: a ?? NO_FLOOR,
          floor_b: b ?? NO_FLOOR,
          time: 0,
          delta: 0,
          count,
          rebuild_at: REBUILD_AT,
        },
      },
    });
    const debris = draw(gpu, {
      shader: debrisShader,
      blend: "premultiplied",
      vertices: 4,
      instances: count,
      geometry: { topology: "triangle-strip" },
      set: {
        particles: buffer,
        debris: { size, grain: 1 / screen.dpr, opacity: 1, rebuilt: 0 },
      },
    });

    return {
      ...options,
      count,
      simulate,
      debris,
      elapsed: 0,
      started: false,
      rebuilt: false,
    };
  };

  const render = () => {
    loop?.stop();
    loop = undefined;
    if (!visible && !breaking) return;

    loop = frameLoop(
      gpu,
      (frame) => {
        // A background tab can hand us one huge step; don't launch debris into orbit.
        const delta = Math.min(time.deltaTime, 1 / 30);
        pointer.strength +=
          ((pointer.active ? 1 : 0) - pointer.strength) *
          Math.min(delta * 6, 1);

        const wreck = breaking;
        if (wreck) {
          // The first frame shows the headline intact, exactly where it was.
          wreck.elapsed += wreck.started ? delta : 0;
          wreck.started = true;
          wreck.simulate.set({ wreck: { time: wreck.elapsed, delta } });
          wreck.debris.set({
            debris: {
              rebuilt: Math.min(Math.max(wreck.elapsed - REBUILD_AT, 0), 1),
              opacity: 1 - Math.max((wreck.elapsed - REBUILT_AT) / FADE, 0),
            },
          });
          frame.computePass((pass) =>
            pass.dispatch(wreck.simulate, Math.ceil(wreck.count / 64)),
          );
        }

        field.set({
          field: {
            time: time.time,
            pointer: [pointer.x, pointer.y, pointer.strength],
            blast: wreck ? wreck.elapsed : -1,
          },
        });
        frame.pass(screen, (pass) => {
          pass.draw(field, { instances: dots });
          if (wreck) pass.draw(wreck.debris);
        });

        if (!wreck) return;
        if (!wreck.rebuilt && wreck.elapsed >= REBUILT_AT) {
          wreck.rebuilt = true;
          wreck.onRebuilt();
        }
        if (wreck.elapsed >= REBUILT_AT + FADE) {
          breaking = undefined;
          queueMicrotask(render);
        }
      },
      breaking ? undefined : { fps: AMBIENT_FPS },
    );
  };
  render();

  return {
    get dpr() {
      return screen.dpr;
    },
    lost: gpu.lost,
    setPointer(x, y, active) {
      if (pointer.strength < 0.01) Object.assign(pointer, { x, y });
      pointer.x = x;
      pointer.y = y;
      pointer.active = active;
    },
    setVisible(next) {
      if (next === visible) return;
      visible = next;
      render();
    },
    setFloor(y) {
      field.set({ field: { floor_y: y } });
    },
    wreck(options) {
      if (breaking || !options.from.count || !options.to.count) return;
      field.set({ field: { origin: options.origin } });
      breaking = createWreck(options);
      render();
    },
    dispose() {
      breaking = undefined;
      gpu.dispose();
    },
  };
};
