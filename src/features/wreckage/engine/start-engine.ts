import {
  clock,
  compute,
  draw,
  frameLoop,
  init,
  storage,
  surface,
  type FrameLoopHandle,
} from "vgpu";

import debrisShader from "@/features/wreckage/shaders/debris.wgsl";
import simulateShader from "@/features/wreckage/shaders/simulate.wgsl";
import type { TextSample } from "@/features/wreckage/utils/sample-text";

const MAX_PARTICLES = 60_000;
const FLOATS_PER_PARTICLE = 8;
const REBUILD_AT = 2.6;
const DONE_AT = 5.5;
const FADE = 0.2;
/** On a GPU too slow to keep up, stop here so the headline always comes back. */
const GIVE_UP_AFTER = 9;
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
  const particles = storage(gpu, MAX_PARTICLES * FLOATS_PER_PARTICLE * 4);

  const simulate = compute(gpu, simulateShader, { set: { particles } });
  const debris = draw(gpu, {
    shader: debrisShader,
    blend: "premultiplied",
    vertices: 4,
    geometry: { topology: "triangle-strip" },
    set: { particles },
  });
  await Promise.all([simulate.compile(), debris.compile(screen)]);

  let loop: FrameLoopHandle | undefined;

  return {
    get dpr() {
      return screen.dpr;
    },
    lost: gpu.lost,
    wreck({ from, to, origin, floors, onRebuilt }) {
      if (loop) return;

      const { count, data } = packParticles({ from, to });
      particles.write(data);

      const [a = NO_FLOOR, b = NO_FLOOR] = floors.map(
        ({ left, right, top }) => [left, right, top, 0],
      );
      // Starts below zero so the first frame shows the headline intact.
      let elapsed = -1;
      let rebuilt = false;
      const startedAt = performance.now();

      loop = frameLoop(gpu, (frame) => {
        // A background tab can hand us one huge step; don't launch debris into orbit.
        const delta = elapsed < 0 ? 0 : Math.min(time.deltaTime, 1 / 15);
        elapsed = Math.max(elapsed, 0) + delta;
        if (performance.now() - startedAt > GIVE_UP_AFTER * 1000)
          elapsed = DONE_AT;

        const size = [screen.size[0] / screen.dpr, screen.size[1] / screen.dpr];
        simulate.set({
          wreck: {
            size,
            origin,
            floor_a: a,
            floor_b: b,
            time: elapsed,
            delta,
            count,
            rebuild_at: REBUILD_AT,
          },
        });
        debris.set({
          debris: {
            size,
            grain: 1 / screen.dpr,
            rebuilt: Math.min(Math.max(elapsed - REBUILD_AT, 0), 1),
            opacity: Math.min(Math.max((DONE_AT - elapsed) / FADE, 0), 1),
          },
        });

        frame.computePass((pass) =>
          pass.dispatch(simulate, Math.ceil(count / 64)),
        );
        frame.pass(screen, (pass) => pass.draw(debris, { instances: count }));

        if (!rebuilt && elapsed >= DONE_AT - FADE) {
          rebuilt = true;
          onRebuilt();
        }
        // The last frame is fully transparent, so nothing is left behind.
        if (elapsed >= DONE_AT) {
          loop?.stop();
          loop = undefined;
        }
      });
    },
    dispose: () => gpu.dispose(),
  };
};
