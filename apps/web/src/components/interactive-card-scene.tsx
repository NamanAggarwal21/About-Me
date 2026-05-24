"use client";

import { useEffect, useRef } from "react";

import { profile } from "@/data/profile";

type CardMotion = {
  glareX: number;
  glareY: number;
  rotateX: number;
  rotateY: number;
};

const restingMotion: CardMotion = {
  glareX: 50,
  glareY: 50,
  rotateX: 0,
  rotateY: 0,
};

export function InteractiveCardScene() {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const targetMotion = useRef<CardMotion>({ ...restingMotion });
  const currentMotion = useRef<CardMotion>({ ...restingMotion });

  useEffect(() => {
    let frameId = 0;

    function updateMotion() {
      const ease = 0.1;
      const current = currentMotion.current;
      const target = targetMotion.current;

      current.rotateX += (target.rotateX - current.rotateX) * ease;
      current.rotateY += (target.rotateY - current.rotateY) * ease;
      current.glareX += (target.glareX - current.glareX) * ease;
      current.glareY += (target.glareY - current.glareY) * ease;

      if (cardRef.current) {
        cardRef.current.style.transform = `rotateX(${current.rotateX.toFixed(3)}deg) rotateY(${current.rotateY.toFixed(3)}deg)`;
      }

      if (glareRef.current) {
        const tiltIntensity = Math.max(Math.abs(current.rotateX), Math.abs(current.rotateY));
        const opacity = Math.min(0.48, tiltIntensity / 42 + 0.08);

        glareRef.current.style.backgroundPosition = `${current.glareX.toFixed(2)}% ${current.glareY.toFixed(2)}%`;
        glareRef.current.style.opacity = opacity.toString();
      }

      frameId = window.requestAnimationFrame(updateMotion);
    }

    updateMotion();

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  function updateTarget(clientX: number, clientY: number) {
    const rect = containerRef.current?.getBoundingClientRect();

    if (!rect) {
      return;
    }

    const normalizedX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const normalizedY = ((clientY - rect.top) / rect.height) * 2 - 1;

    targetMotion.current = {
      glareX: 50 + normalizedX * 38,
      glareY: 50 + normalizedY * 38,
      rotateX: normalizedY * -18,
      rotateY: normalizedX * 18,
    };
  }

  function resetTarget() {
    targetMotion.current = { ...restingMotion };
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[var(--terminal-panel)]"
      onMouseMove={(event) => updateTarget(event.clientX, event.clientY)}
      onMouseLeave={resetTarget}
      onTouchEnd={resetTarget}
      onTouchMove={(event) => {
        const touch = event.touches[0];

        if (touch) {
          updateTarget(touch.clientX, touch.clientY);
        }
      }}
      style={{ perspective: "1200px" }}
    >
      <div
        ref={cardRef}
        className="group relative h-[480px] w-[300px] cursor-pointer will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="absolute -top-[1000px] left-1/2 z-0 flex h-[1000px] w-6 -translate-x-1/2 translate-z-[-2px] flex-col items-center justify-end overflow-hidden border-zinc-800 border-x bg-zinc-950"
          style={{ transform: "translateX(-50%) translateZ(-2px)" }}
        >
          <div className="absolute bottom-10 flex flex-col items-center gap-8 opacity-55">
            <span className="rotate-180 font-bold font-mono text-[10px] text-zinc-500 [writing-mode:vertical-rl]">
              NAMAN.DEV
            </span>
            <span className="rotate-180 font-bold font-mono text-[10px] text-zinc-500 [writing-mode:vertical-rl]">
              NAMAN.DEV
            </span>
            <span className="rotate-180 font-bold font-mono text-[10px] text-zinc-500 [writing-mode:vertical-rl]">
              NAMAN.DEV
            </span>
          </div>
        </div>

        <div
          className="absolute -top-8 left-1/2 z-10 h-12 w-12"
          style={{ transform: "translateX(-50%) translateZ(10px)" }}
        >
          <div className="flex h-full w-full items-center justify-center rounded-lg bg-zinc-900 shadow-2xl shadow-black/70">
            <div className="h-2 w-8 rounded-full bg-black/70" />
          </div>
          <div className="absolute -bottom-4 left-1/2 h-8 w-4 -translate-x-1/2 rounded-full border-2 border-zinc-600" />
        </div>

        <div className="absolute inset-0 overflow-hidden rounded-xl border border-zinc-800/70 bg-[#090909] shadow-2xl shadow-black/80 transition-colors duration-300 group-hover:border-[var(--terminal-primary)]/25">
          <div
            ref={glareRef}
            className="pointer-events-none absolute inset-0 z-30 opacity-0 mix-blend-overlay transition-opacity duration-300"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 58%)",
              backgroundSize: "200% 200%",
            }}
          />
          <div className="pointer-events-none absolute inset-0 z-10 opacity-20 mix-blend-overlay [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.45)_1px,transparent_0)] [background-size:8px_8px]" />
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-bl from-white/8 via-transparent to-black/30" />

          <div className="relative z-20 flex h-full flex-col p-6">
            <div className="mb-8 flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded border-2 border-zinc-700 bg-black/55">
                <span className="font-bold font-mono text-xl text-zinc-400">NA</span>
              </div>
              <span className="font-bold font-mono text-zinc-400 text-xs tracking-widest">
                naman.dev
              </span>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center">
              <div className="relative mb-6 h-52 w-52 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900 grayscale brightness-90 contrast-125 transition duration-500 group-hover:grayscale-0">
                <img
                  alt={profile.name}
                  className="h-full w-full object-cover object-top"
                  draggable={false}
                  src="/assets/mee-gray.jpeg"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/45 to-transparent" />
              </div>

              <h2 className="text-center font-bold font-mono text-3xl text-white tracking-tight">
                {profile.name}
              </h2>
              <p className="mt-2 rounded-full border border-[var(--terminal-primary)]/20 bg-[var(--terminal-primary-soft)] px-3 py-1 font-mono text-white text-xs">
                {profile.title}
              </p>
            </div>

            <div className="mt-auto flex items-end justify-between border-zinc-800/70 border-t pt-6">
              <div className="flex flex-col">
                <span className="font-mono text-[10px] text-zinc-600 uppercase tracking-wider">
                  Location
                </span>
                <span className="font-mono text-xs text-zinc-400">{profile.location}</span>
              </div>

              <div className="flex flex-col items-end">
                <div className="mb-1 flex h-4 gap-[2px] opacity-50">
                  {[10, 16, 12, 16, 8, 14, 16, 10, 16, 12, 8, 16].map((height, index) => (
                    <span
                      className="w-[2px] bg-zinc-600"
                      key={`${height}-${index}`}
                      style={{ height }}
                    />
                  ))}
                </div>
                <span className="font-mono text-[10px] text-zinc-600">ID: 2026</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
