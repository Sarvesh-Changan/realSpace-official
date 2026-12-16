'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { reraPath } from '@/lib/rera/routes';

export interface HeroSectionProps {
  onOpenConsultation?: () => void;
  onExploreProperties?: () => void;
  heroHeadline?: string | null;
  heroSubhead?: string | null;
  heroImageUrl?: string | null;
  heroSlides?: Array<{
    imageUrl: string;
    heading?: string;
    subheading?: string;
    buttonText?: string;
    slug?: string;
  }>;
  heroSlideInterval?: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreProperties,
  heroHeadline,
  heroSubhead,
  heroImageUrl,
  heroSlides = [],
  heroSlideInterval = 8,
}) => {
  const fallbackHeroImage = '/arnav/images/slider/slide3.jpg';
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [touchPaused, setTouchPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchResumeTimer = useRef<number | null>(null);
  const hasSlideshow = heroSlides.length > 1;

  useEffect(() => {
    if (!hasSlideshow || touchPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const interval = Math.max(5, Math.min(15, heroSlideInterval)) * 1000;
    const timer = window.setInterval(() => {
      setActiveSlideIndex((current) => (current + 1) % heroSlides.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [hasSlideshow, heroSlideInterval, heroSlides.length, touchPaused]);

  useEffect(() => () => {
    if (touchResumeTimer.current !== null) window.clearTimeout(touchResumeTimer.current);
  }, []);

  const activeSlide = hasSlideshow ? heroSlides[activeSlideIndex] : null;
  const showPreviousSlide = () => setActiveSlideIndex((current) => (current - 1 + heroSlides.length) % heroSlides.length);
  const showNextSlide = () => setActiveSlideIndex((current) => (current + 1) % heroSlides.length);
  const handleExploreProperties = () => {
    if (onExploreProperties) {
      onExploreProperties();
    } else {
      const el = document.getElementById('featured-inventory');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const headline = activeSlide?.heading?.trim() || heroHeadline?.trim() || 'Find Your Dream Home in Thane';
  const subheading = activeSlide?.subheading?.trim() || heroSubhead?.trim();
  const backgroundImage = activeSlide?.imageUrl || heroImageUrl;
  const primaryButtonText = activeSlide?.buttonText?.trim() || 'Explore Properties';
  const primaryButtonSlug = activeSlide?.slug?.trim();

  return (
    <section
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
        setTouchPaused(true);
        if (touchResumeTimer.current !== null) window.clearTimeout(touchResumeTimer.current);
      }}
      onTouchEnd={(event) => {
        const startX = touchStartX.current;
        const endX = event.changedTouches[0]?.clientX;
        if (startX !== null && endX !== undefined && Math.abs(endX - startX) > 40) {
          if (endX < startX) showNextSlide();
          else showPreviousSlide();
        }
        touchStartX.current = null;
        touchResumeTimer.current = window.setTimeout(() => setTouchPaused(false), 4000);
      }}
      className="relative min-h-[calc(100svh-7rem)] w-full overflow-hidden bg-[#1C1C1C] text-white md:h-[calc(100svh-7rem)]"
    >
      {/* Background image (neutral fallback when missing) */}
      <div className="absolute inset-0 z-0">
        {backgroundImage ? (
          <Image
            key={backgroundImage}
            src={backgroundImage}
            alt={headline}
            fill
            priority
            sizes="100vw"
            className="animate-hero-background object-cover object-center"
            referrerPolicy="no-referrer"
            unoptimized
            onError={(event) => {
              if (event.currentTarget.src !== new URL(fallbackHeroImage, window.location.href).href) {
                event.currentTarget.src = fallbackHeroImage;
              }
            }}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1C1C1C] via-[#242424] to-[#141414]" />
        )}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-black/65 via-black/35 to-black/5"
      />
      {hasSlideshow && (
        <div className="absolute right-4 top-4 z-20 hidden items-center gap-2 md:flex sm:right-6 sm:top-6">
          <button
            type="button"
            onClick={showPreviousSlide}
            aria-label="Previous hero image"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-black/35 text-white backdrop-blur-sm transition hover:scale-105 hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-12 sm:w-12"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={showNextSlide}
            aria-label="Next hero image"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-black/35 text-white backdrop-blur-sm transition hover:scale-105 hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-12 sm:w-12"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}

      <div className="relative z-10 mx-auto flex min-h-[calc(100svh-7rem)] w-full max-w-7xl flex-col justify-center px-5 py-24 [text-shadow:0_2px_12px_rgba(0,0,0,0.55)] sm:px-8 md:min-h-0 md:h-full md:py-28 lg:py-32">
        {/* Hero Headline */}
        <h1
          key={`hero-heading-${activeSlideIndex}`}
          className="animate-hero-heading font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white font-normal leading-[1.15] max-w-3xl mb-6"
          style={{ textWrap: 'balance' }}
        >
          {headline}
        </h1>

        {/* Narrative Description */}
        {subheading && (
          <div key={`hero-subheading-${activeSlideIndex}`} className="mb-8 flex max-w-4xl items-center gap-4 text-center text-sm uppercase tracking-[0.18em] text-[#EEE6DD]/90 sm:text-base">
            <span aria-hidden="true" className="h-px flex-1 bg-white/80" />
            <p className="font-body">{subheading}</p>
            <span aria-hidden="true" className="h-px flex-1 bg-white/80" />
          </div>
        )}

        {/* Action Controls */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
          {primaryButtonSlug ? (
            <Link
              key={`hero-button-${activeSlideIndex}`}
              href={reraPath(primaryButtonSlug)}
              className="realspace-cta animate-hero-button inline-flex w-fit max-w-full items-center justify-center gap-2.5 whitespace-nowrap px-7 py-3.5 font-semibold text-xs uppercase tracking-wider group"
            >
              <span>{primaryButtonText}</span>
            </Link>
          ) : (
            <button
              key={`hero-button-${activeSlideIndex}`}
              onClick={handleExploreProperties}
              className="realspace-cta animate-hero-button inline-flex w-fit max-w-full items-center justify-center gap-2.5 whitespace-nowrap px-7 py-3.5 font-semibold text-xs uppercase tracking-wider group"
            >
              <span>{primaryButtonText}</span>
            </button>
          )}

        </div>

      </div>
      {hasSlideshow && (
        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2" aria-label="Hero slides">
          {heroSlides.map((slide, index) => (
            <button key={`${slide.imageUrl}-${index}`} type="button" onClick={() => setActiveSlideIndex(index)} aria-label={`Show slide ${index + 1}`} aria-current={index === activeSlideIndex} className="flex h-11 w-11 items-center justify-center rounded-full">
              <span aria-hidden="true" className={`block h-1.5 rounded-full transition-all ${index === activeSlideIndex ? 'w-8 bg-[#C8A96A]' : 'w-3 bg-white/60 hover:bg-white'}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
};
