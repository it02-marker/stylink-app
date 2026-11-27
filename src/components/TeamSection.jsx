import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { homeTeamImages } from '../data/teamGalleryImages';

export default function TeamSection() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const showNext = useCallback(() => {
    setCurrentSlide((current) => (current + 1) % homeTeamImages.length);
  }, []);

  useEffect(() => {
    if (homeTeamImages.length <= 1) return undefined;

    const interval = window.setInterval(showNext, 5000);
    return () => window.clearInterval(interval);
  }, [showNext]);

  return (
    <section className="bg-white py-14 sm:py-18 lg:py-20">
      <div className="site-container">
        <div className="grid w-full overflow-hidden border border-brand-border bg-brand-slate md:grid-cols-2">
          <div
            className="relative min-h-64 overflow-hidden p-4 sm:min-h-80 sm:p-6 md:min-h-[28rem]"
            aria-label="Stylink team image gallery"
          >
            {homeTeamImages.map((image, index) => (
              <div
                key={image.src}
                className={`absolute inset-4 flex items-center justify-center transition-opacity duration-700 sm:inset-6 ${
                  currentSlide === index ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
                aria-hidden={currentSlide !== index}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  className="h-full w-full rounded-lg object-cover object-center sm:rounded-xl"
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              </div>
            ))}

            {homeTeamImages.length > 1 && (
              <>
                <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 gap-2">
                  {homeTeamImages.map((image, index) => (
                    <button
                      key={image.src}
                      type="button"
                      onClick={() => setCurrentSlide(index)}
                      className={`h-2.5 transition-all ${
                        currentSlide === index
                          ? 'w-8 bg-brand-orange'
                          : 'w-2.5 bg-white/70 hover:bg-white'
                      }`}
                      aria-label={`Go to team image ${index + 1}`}
                      aria-current={currentSlide === index ? 'true' : undefined}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
            <h2 className="max-w-lg text-3xl font-bold leading-tight tracking-tight text-brand-navy sm:text-4xl">
              The people behind your parts support
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-gray-600">
              From finding the right component to checking availability, our team is ready to help keep your trucks on the road.
            </p>
            <Link
              to="/about"
              className="mt-7 inline-flex w-fit items-center gap-2 text-sm font-bold text-brand-navy transition-colors hover:text-brand-orange"
            >
              Learn more about Stylink
              <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
