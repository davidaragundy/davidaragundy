"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { HEADLINES } from "@/features/wreckage/data/headlines";
import type { Engine } from "@/features/wreckage/engine/start-engine";
import { canRender } from "@/features/wreckage/utils/can-render";
import { sampleText } from "@/features/wreckage/utils/sample-text";

/** How far the canvas runs past the card tops, for debris that misses them. */
const CANVAS_OVERLAP = 100;

/** Debris lands on these: the post cards right below the hero. */
const FLOOR_SELECTOR = "[data-slot=card]";

const getFloors = () =>
  [...document.querySelectorAll(FLOOR_SELECTOR)].slice(0, 2).map((card) => {
    const { left, right, top } = card.getBoundingClientRect();
    return {
      left: left + window.scrollX,
      right: right + window.scrollX,
      top: top + window.scrollY,
    };
  });

/**
 * The home page intro. Server-rendered as plain text; where the GPU allows it,
 * one word in the copy turns out to be load-bearing.
 */
export const Hero = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const engineRef = useRef<Promise<Engine>>(undefined);
  const busyRef = useRef(false);
  const [isArmed, setIsArmed] = useState(false);
  const [headline, setHeadline] = useState(0);

  // Back to a plain page, whatever was going on.
  const reset = (canvas = canvasRef.current, title = headlineRef.current) => {
    void engineRef.current?.then((engine) => engine.dispose()).catch(() => {});
    engineRef.current = undefined;
    busyRef.current = false;
    if (canvas) canvas.style.opacity = "0";
    if (title) title.style.opacity = "";
    setIsArmed(false);
  };
  const onReset = useEffectEvent(reset);

  useEffect(() => {
    let isCurrent = true;
    // Refs are already cleared when the cleanup runs, so hold on to the elements.
    const canvas = canvasRef.current;
    const title = headlineRef.current;
    void canRender().then((can) => {
      if (!can || !isCurrent) return;
      setIsArmed(true);
      console.info("talk is cheap. clicking on the wreckage is free.");
    });

    return () => {
      isCurrent = false;
      onReset(canvas, title);
    };
  }, []);

  // Nothing is downloaded until someone reaches for the word.
  const load = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    engineRef.current ??= (async () => {
      const { startEngine } =
        await import("@/features/wreckage/engine/start-engine");
      return startEngine(canvas);
    })();

    const loading = engineRef.current;
    const onLost = () => {
      if (engineRef.current === loading) reset();
    };
    loading.then((engine) => engine.lost.then(onLost)).catch(onLost);
    return loading;
  };

  const wreck = async (trigger: HTMLElement) => {
    if (busyRef.current) return;
    busyRef.current = true;

    const loading = load();
    const engine = await loading?.catch(() => undefined);
    const canvas = canvasRef.current;
    const title = headlineRef.current;
    if (!engine || !canvas || !title || engineRef.current !== loading) return;

    const floors = getFloors();
    const word = trigger.getBoundingClientRect();
    const origin: [number, number] = [
      word.left + word.width / 2 + window.scrollX,
      word.top + word.height / 2 + window.scrollY,
    ];
    const ground = Math.min(...floors.map(({ top }) => top));
    canvas.style.height = `${Math.ceil(Number.isFinite(ground) ? ground : window.innerHeight) + CANVAS_OVERLAP}px`;
    canvas.style.opacity = "1";

    // Measure both headlines in place. The debris is drawn before the next paint,
    // so the swap is never visible.
    const from = sampleText(title, engine.dpr);
    flushSync(() => setHeadline((headline + 1) % HEADLINES.length));
    const to = sampleText(title, engine.dpr);
    if (!from.count || !to.count) {
      busyRef.current = false;
      return;
    }

    title.style.opacity = "0";
    engine.wreck({
      from,
      to,
      origin,
      floors,
      onRebuilt: () => {
        title.style.opacity = "";
        busyRef.current = false;
      },
    });
  };

  return (
    <section className="flex max-w-2xl flex-col gap-6">
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-dvh w-full opacity-0"
      />

      <h1
        ref={headlineRef}
        aria-live="polite"
        className="title text-4xl leading-[1.1] font-[450] tracking-[-0.06em] md:text-5xl"
      >
        {HEADLINES[headline]}
      </h1>

      <p className="text-muted-foreground text-lg leading-8">
        {`i guess this space is supposed to be full of deep revelations,
          but talk is cheap. i like to think i know how to build stuff and
          occasionally, it actually works. if you are curious, check out my
          profiles to see the proof (or the `}
        {isArmed ? (
          <button
            type="button"
            onPointerEnter={() => void load()}
            onFocus={() => void load()}
            onClick={({ currentTarget }) => void wreck(currentTarget)}
            className="hover:text-foreground cursor-pointer transition-colors"
          >
            wreckage
          </button>
        ) : (
          "wreckage"
        )}
        {`).`}
      </p>

      <p className="text-muted-foreground">
        regards,
        <br />
        David Aragundy
      </p>
    </section>
  );
};
