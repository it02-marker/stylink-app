import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { heroSections, heroSlides } from "../data/heroContent";

export default function Hero() {
  const content = heroSections?.home;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const totalSlides = heroSlides?.length || 0;
  const autoSwapSpeed = 5000;

  const nextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;
    const timer = setInterval(nextSlide, autoSwapSpeed);
    return () => clearInterval(timer);
  }, [nextSlide, totalSlides, isPaused]);

  if (!content || totalSlides === 0) return null;

  return (
    <section
      id="home"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative flex min-h-[clamp(28rem,78svh,42rem)] sm:min-h-[85dvh] w-full items-center overflow-hidden bg-brand-navy py-20 sm:py-28"
    >
      {/* Background Slides (Crossfade + Subtle Ken Burns Zoom) */}
      <div className="absolute inset-0 z-0">
        {heroSlides.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-100 z-10" : "opacity-0 z-0"
              }`}
            >
              <img
                src={slide.imageUrl}
                alt={slide.alt || ""}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                className={`h-full w-full object-cover object-center transition-transform duration-[6000ms] ease-out ${
                  isActive ? "scale-105" : "scale-100"
                }`}
              />
              {/* Directional Gradient Overlay for Text Contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navyDark/90 via-brand-navy/50 to-brand-navyDark/30 sm:bg-gradient-to-r sm:from-brand-navyDark/85 sm:via-brand-navy/45 sm:to-transparent" />
            </div>
          );
        })}
      </div>

      {/* Hero Content Overlay */}
      <div className="site-container relative z-20">
        <div className="mx-auto max-w-3xl text-center sm:mx-0 sm:text-left">
          {/* Optional Eyebrow Badge */}
          {content.eyebrow && (
            <span className="mb-4 inline-block rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-brand-orange backdrop-blur-sm">
              {content.eyebrow}
            </span>
          )}

          <h1 className="mx-auto mb-5 max-w-[15ch] text-balance text-[clamp(2rem,7.5vw,3rem)] sm:mx-0 sm:text-[clamp(3.25rem,5.5vw,5.25rem)] font-extrabold uppercase leading-[1.03] tracking-tight text-white drop-shadow-sm">
            {content.title}
          </h1>

          <p className="mx-auto mb-8 max-w-xl text-[clamp(0.95rem,3.8vw,1.125rem)] font-normal leading-relaxed text-gray-200/90 sm:mx-0">
            {content.description}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3 sm:mt-12 sm:justify-start sm:gap-4">
            <Link
              to="/outlets"
              className="hero-cta-outline inline-flex rounded-full border border-white bg-transparent px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-8 sm:py-3.5 sm:text-sm"
            >
              {content.ctaLabel}
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Controls: Expanding Pill Indicators */}
      {totalSlides > 1 && (
        <div
          className="absolute bottom-8 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 sm:left-auto sm:right-12 sm:translate-x-0"
          role="tablist"
          aria-label="Hero slides"
        >
          {heroSlides.map((slide, index) => {
            const isActive = currentSlide === index;
            return (
              <button
                key={slide.id || index}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={isActive ? "true" : undefined}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-8 bg-brand-orange"
                    : "w-2.5 bg-white/40 hover:bg-white/75"
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
