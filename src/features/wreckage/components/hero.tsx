"use client";

import { useEffect, useRef, useState } from "react";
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
 * The home page intro. Server-rendered as plain text; where the GPU allows it, a
 * dot field fades in behind and one word in the copy turns out to be load-bearing.
 */
export const Hero = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const engineRef = useRef<Engine>(undefined);
  const busyRef = useRef(false);
  const [isReady, setIsReady] = useState(false);
  const [headline, setHeadline] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const title = headlineRef.current;
    if (!canvas || !title) return;

    const abort = new AbortController();
    const { signal } = abort;

    // Back to a plain page, whatever was going on.
    const reset = () => {
      engineRef.current?.dispose();
      engineRef.current = undefined;
      busyRef.current = false;
      canvas.style.opacity = "0";
      title.style.opacity = "";
      setIsReady(false);
    };
    const stop = () => {
      if (signal.aborted) return;
      abort.abort();
      reset();
    };

    const layout = () => {
      const floor = Math.min(...getFloors().map(({ top }) => top));
      const height = Number.isFinite(floor) ? floor : window.innerHeight;
      canvas.style.height = `${Math.ceil(height) + CANVAS_OVERLAP}px`;
      engineRef.current?.setFloor(height);
    };

    const start = async () => {
      if (!(await canRender()) || signal.aborted) return;
      const { startEngine } =
        await import("@/features/wreckage/engine/start-engine");
      if (signal.aborted) return;

      layout();
      const engine = await startEngine(canvas);
      if (signal.aborted) return engine.dispose();
      engineRef.current = engine;
      void engine.lost.then(stop);
      layout();

      const resize = new ResizeObserver(layout);
      resize.observe(document.body);
      const intersection = new IntersectionObserver(([entry]) =>
        engine.setVisible(entry?.isIntersecting ?? true),
      );
      intersection.observe(canvas);
      signal.addEventListener("abort", () => {
        resize.disconnect();
        intersection.disconnect();
      });

      window.addEventListener(
        "pointermove",
        ({ pageX, pageY, pointerType }) =>
          engine.setPointer(pageX, pageY, pointerType === "mouse"),
        { passive: true, signal },
      );
      document.documentElement.addEventListener(
        "pointerleave",
        ({ pageX, pageY }) => engine.setPointer(pageX, pageY, false),
        { signal },
      );

      canvas.style.opacity = "1";
      setIsReady(true);
      console.info("talk is cheap. clicking on the wreckage is free.");
    };

    // Decoration waits until the page is done with everything that matters.
    const idle =
      "requestIdleCallback" in window
        ? window.requestIdleCallback
        : (callback: () => void) => window.setTimeout(callback, 200);
    idle(() => {
      if (signal.aborted) return;
      start().catch(stop);
    });

    return stop;
  }, []);

  const wreck = (trigger: HTMLElement) => {
    const engine = engineRef.current;
    const title = headlineRef.current;
    if (!engine || !title || busyRef.current) return;
    busyRef.current = true;

    const word = trigger.getBoundingClientRect();
    const origin: [number, number] = [
      word.left + word.width / 2 + window.scrollX,
      word.top + word.height / 2 + window.scrollY,
    ];
    const next = (headline + 1) % HEADLINES.length;

    // Measure both headlines in place. The debris is drawn before the next paint,
    // so the swap is never visible.
    const from = sampleText(title, engine.dpr);
    flushSync(() => setHeadline(next));
    const to = sampleText(title, engine.dpr);
    const floors = getFloors();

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
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-dvh w-full opacity-0 transition-opacity duration-1000"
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
        {isReady ? (
          <button
            type="button"
            onClick={({ currentTarget }) => wreck(currentTarget)}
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
