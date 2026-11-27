// src/components/Teaching.jsx
import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import SectionTitle from "./SectionTitle";
import { TeachingStatsMarquee } from "./StatsStrip";
import { METRICS } from "../data/profileData";
import showcaseVideo from "../assets/teaching-showcase-1080p.mp4";
import showcasePoster from "../assets/teaching-showcase-poster.jpg";

// One 16:9 showcase. Plays only while on screen; never autoplays under reduced motion.
function TeachingShowcase() {
  const reduceMotion = useReducedMotion();
  const videoRef = useRef(null);
  // Set when the visitor pauses with the controls, so scrolling back doesn't override them.
  const userPausedRef = useRef(false);
  const autoPausingRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!reduceMotion && !userPausedRef.current) video.play().catch(() => {});
        } else if (!video.paused) {
          autoPausingRef.current = true;
          video.pause();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduceMotion]);

  const onPause = () => {
    if (autoPausingRef.current) autoPausingRef.current = false;
    else userPausedRef.current = true;
  };

  return (
    <div className="mx-auto max-w-[880px] mb-16">
      <div className="relative overflow-hidden rounded-[28px] bg-canvas-alt border border-hairline shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-shadow duration-500 hover:shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
        <video
          ref={videoRef}
          src={showcaseVideo}
          poster={showcasePoster}
          width={1920}
          height={1080}
          muted
          playsInline
          loop
          preload="metadata"
          controls
          onPlay={() => (userPausedRef.current = false)}
          onPause={onPause}
          aria-label="Teaching showcase: moments from lectures and workshops"
          className="block aspect-video w-full h-auto object-cover"
        />
      </div>
    </div>
  );
}

export default function Teaching() {
  return (
    <section id="teaching" className="bg-canvas">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <SectionTitle kicker="Teaching" title="How I teach." />
        <p className="-mt-8 mb-10 text-[15px] text-subtle max-w-xl">
          Moments from 100+ lectures and workshops: System Design, Electron, Node.js, CLI tooling.
        </p>
        <TeachingShowcase />
        <div className="mt-12">
          <TeachingStatsMarquee />
        </div>
        <p className="mt-8 max-w-3xl text-[15px] text-subtle leading-relaxed">
          {METRICS.fullyUnderstood}% of {METRICS.responses} feedback responses said they understood the
          lecture completely. Two SESD workshops (OOP Backend Architecture, CLI Engineering) drew 514
          responses at 4.07/5 and 450+ GitHub project submissions.
        </p>
      </div>
    </section>
  );
}
