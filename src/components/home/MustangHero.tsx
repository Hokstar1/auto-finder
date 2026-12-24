"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Car, ChevronDown, KeyRound } from "lucide-react";
import { BrandLogo } from "@/components/layout";
import { ButtonLink, SectionTag } from "@/components/ui";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const HERO_VIDEO_SRC = "/hero/mustang-reveal.mp4";
const HERO_POSTER_SRC = "/hero/mustang.webp";

const WIND_STREAKS = [
  { top: "36%", width: "38%", height: "1px", delay: "0s", duration: "1.1s", red: false },
  { top: "44%", width: "45%", height: "1.5px", delay: "0.28s", duration: "0.95s", red: true },
  { top: "53%", width: "32%", height: "1px", delay: "0.52s", duration: "1.2s", red: false },
  { top: "62%", width: "50%", height: "1.5px", delay: "0.14s", duration: "0.85s", red: false },
  { top: "71%", width: "42%", height: "2px", delay: "0.4s", duration: "0.9s", red: true },
  { top: "79%", width: "55%", height: "1px", delay: "0.65s", duration: "0.75s", red: false },
  { top: "84%", width: "46%", height: "1.5px", delay: "0.2s", duration: "0.7s", red: true },
] as const;

export interface MustangHeroProps {
  tagline?: string;
  subtitle?: string;
}

/**
 * Full-screen hero powered by `/public/hero/mustang-reveal.mp4` with the S&H Auto Finder
 * logo, tagline, subtitle, and Buy/Rent buttons overlaid on top.
 * - On video end, captures the final frame onto a canvas and animates sleek aerodynamic
 *   wind streaks flowing across the car.
 * - As the visitor scrolls past the hero, GSAP ScrollTrigger zooms the car off screen.
 */
export function MustangHero({
  tagline = "Find It. Drive It. Love It",
  subtitle = "Trusted car sourcing, verified vehicles for sale, and reliable car rentals across Banjul, Serrekunda, and Brikama.",
}: MustangHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const speedStreakRef = useRef<HTMLDivElement | null>(null);

  const [videoEnded, setVideoEnded] = useState(false);
  const [frameCaptured, setFrameCaptured] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Ensure muted autoplay kicks off reliably on mobile Safari/Chrome
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoEnded) return;
    video.muted = true;
    video.playsInline = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Fallback: browser may require interaction before autoplay
      });
    }
  }, [videoEnded]);

  // Capture the final frame of the video onto the canvas when playback completes
  const captureFinalFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
      setVideoEnded(true);
      return;
    }

    try {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        setFrameCaptured(true);
      }
    } catch {
      // Keep video paused on its last frame if canvas draw fails
    }

    setVideoEnded(true);
  };

  // GSAP ScrollTrigger: zoom the car off screen and fade overlay as the user scrolls past
  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    const overlay = overlayRef.current;
    if (!section || !stage) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 0.65,
        },
      });

      tl.to(
        stage,
        {
          scale: 1.18,
          xPercent: 22,
          opacity: 0.1,
          ease: "power2.in",
        },
        0
      )
        .to(
          overlay,
          {
            y: -40,
            opacity: 0,
            ease: "power2.out",
          },
          0
        )
        .to(
          speedStreakRef.current,
          {
            opacity: 1,
            scaleX: 1.35,
            ease: "power2.in",
          },
          0
        );
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-label="S&H Auto Finder Mustang GT Hero"
      className="relative h-screen min-h-[580px] w-full overflow-hidden bg-brand-black text-brand-white"
    >
      {/* Background Video + Captured End-Frame Stage */}
      <div
        ref={stageRef}
        className={cn(
          "absolute inset-0 z-10 h-full w-full origin-center will-change-transform",
          videoEnded && !reducedMotion && "hero-engine-idle"
        )}
      >
        {/* Main Hero Video */}
        <video
          ref={videoRef}
          src={HERO_VIDEO_SRC}
          poster={HERO_POSTER_SRC}
          aria-label="Ford Mustang GT featured by S&H Auto Finder"
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={captureFinalFrame}
          onError={() => setVideoError(true)}
          className={cn(
            "h-full w-full object-contain sm:object-cover object-center transition-opacity duration-200",
            videoEnded && frameCaptured ? "opacity-0" : "opacity-100"
          )}
        />

        {/* Captured final frame canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full object-contain sm:object-cover object-center transition-opacity duration-200",
            videoEnded && frameCaptured ? "opacity-100" : "opacity-0"
          )}
        />

        {/* Aerodynamic wind streaks flowing past the captured car */}
        {videoEnded && !reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {WIND_STREAKS.map((streak, i) => (
              <span
                key={i}
                style={{
                  top: streak.top,
                  width: streak.width,
                  height: streak.height,
                  animationDelay: streak.delay,
                  animationDuration: streak.duration,
                }}
                className={cn(
                  "hero-speed-line absolute left-0 rounded-full blur-[0.5px]",
                  streak.red
                    ? "bg-gradient-to-r from-transparent via-brand-red/75 to-transparent"
                    : "bg-gradient-to-r from-transparent via-brand-white/45 to-transparent"
                )}
              />
            ))}
          </div>
        )}

        {videoError && (
          <div className="absolute inset-0 flex items-center justify-center bg-brand-black p-6 text-center text-brand-white/80">
            <p className="font-display text-xl italic uppercase tracking-wide">
              Place <span className="text-brand-red">mustang-reveal.mp4</span> inside{" "}
              <code className="text-brand-white">public/hero/</code>
            </p>
          </div>
        )}
      </div>

      {/* Dark racing contrast gradient so logo, tagline, and buttons remain crisp */}
      <div
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-brand-black/85 via-brand-black/55 to-brand-black/25"
        aria-hidden="true"
      />

      {/* Red speed-trail flash as the car zooms off on scroll */}
      {!reducedMotion && (
        <div
          ref={speedStreakRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-2/3 origin-right bg-gradient-to-l from-brand-red/35 via-brand-red/10 to-transparent opacity-0"
        />
      )}

      {/* Foreground Hero Content Overlay placed on top of the video */}
      <div
        ref={overlayRef}
        className="relative z-30 mx-auto flex h-full w-full max-w-7xl flex-col justify-center px-4 pt-24 pb-20 sm:px-6 sm:pt-28 lg:px-8"
      >
        <div className="max-w-3xl space-y-5 sm:space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <BrandLogo size="md" framed priority />
            <SectionTag tone="red">S&amp;H Auto Finder · The Gambia</SectionTag>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold italic uppercase tracking-tight leading-[0.95] text-brand-white drop-shadow">
            <span className="sr-only">
              S&amp;H Auto Finder — Cars for Sale &amp; Rent in The Gambia.{" "}
            </span>
            {tagline}
          </h1>

          <p className="max-w-xl text-sm sm:text-lg text-brand-white/85 leading-relaxed">
            {subtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <ButtonLink href="/sale" variant="primary" size="lg">
              <Car className="h-5 w-5" aria-hidden="true" />
              Buy a Car
            </ButtonLink>
            <ButtonLink
              href="/rental"
              variant="outline"
              size="lg"
              className="border-brand-white text-brand-white hover:border-brand-red hover:text-brand-red"
            >
              <KeyRound className="h-5 w-5" aria-hidden="true" />
              Rent a Car
            </ButtonLink>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-brand-white/75">
          <span className="font-display text-xs font-bold italic uppercase tracking-widest">
            Scroll to explore more
          </span>
          <ChevronDown className="h-5 w-5 animate-bounce text-brand-red" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
