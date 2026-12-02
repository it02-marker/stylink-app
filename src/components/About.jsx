import React, { useCallback, useEffect, useState } from 'react';
import { companyOverview } from '../data/siteContent';
import { aboutTeamImages } from '../data/teamGalleryImages';

function HighlightImageCarousel({ images }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const showNext = useCallback(() => {
    setCurrentSlide((current) => (current + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    const interval = window.setInterval(showNext, 5000);
    return () => window.clearInterval(interval);
  }, [showNext]);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden p-4 sm:p-6 md:aspect-auto md:min-h-[24rem] lg:min-h-[30rem]">
      {images.map((image, index) => (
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
      <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setCurrentSlide(index)}
            className={`h-2.5 transition-all ${
              currentSlide === index
                ? 'w-8 bg-brand-orange'
                : 'w-2.5 bg-white/70 hover:bg-white'
            }`}
            aria-label={`Go to image ${index + 1}`}
            aria-current={currentSlide === index ? 'true' : undefined}
          />
        ))}
      </div>
    </div>
  );
}

export default function About() {
  const companyHighlights = [
    {
      title: 'Close to the operators who keep Zimbabwe moving',
      description:
        'Our outlets in Harare and Bulawayo give workshops, fleet operators, and transport businesses direct access to parts advice and practical counter service close to where they operate.',
      image: '/images/team-service-counter-01.jpg',
      imageAlt: 'Stylink team providing service at the customer counter',
    },
    {
      title: 'Experienced people behind every parts enquiry',
      description:
        'From identifying a replacement component to confirming availability and matching a request to the right truck, our team provides clear, hands-on support to help workshops resolve problems efficiently.',
      images: aboutTeamImages,
    },
    {
      title: 'A dependable source for critical components',
      description:
        'We maintain a broad selection of heavy-duty Japanese truck spares, replacement components, and workshop supplies for everyday maintenance, urgent repairs, and fleet support.',
      image: '/images/Harare/outlet-storefront-04.jpg',
      imageAlt: 'Stylink staff working in the parts showroom',
    },
  ];

  return (
    <section id="about" className="border-b border-brand-border bg-white py-14 sm:py-18 lg:py-20">
      <div className="site-container">
        <div className="w-full">
          <header className="mb-14 border-b border-brand-border pb-10">
            <p className="text-base leading-7 text-gray-600 sm:text-lg">
              <strong className="text-brand-navy">{companyOverview.name}</strong>{' '}
              {companyOverview.description}
            </p>
          </header>

          <section className="border-b border-brand-border pb-16">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h3 className="text-2xl font-bold leading-tight tracking-tight text-brand-navy sm:text-3xl">
                Parts, people and local service
              </h3>
            </div>

            <div className="flex flex-col gap-32 sm:gap-36">
              {companyHighlights.map((highlight, index) => {
                const imageOnRight = index % 2 === 1;
                return (
                  <article
                    key={highlight.title}
                    className="grid min-h-[24rem] grid-cols-1 items-stretch border border-brand-border bg-brand-slate md:grid-cols-[0.95fr_1.05fr] lg:min-h-[30rem]"
                  >
                    <div className={imageOnRight ? 'md:order-2' : ''}>
                      {highlight.images ? (
                        <HighlightImageCarousel images={highlight.images} />
                      ) : (
                        <div className="relative aspect-[4/3] w-full overflow-hidden p-4 sm:p-6 md:aspect-auto md:min-h-[24rem] lg:min-h-[30rem]">
                          <img
                            src={highlight.image}
                            alt={highlight.imageAlt}
                            className="absolute inset-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] rounded-lg object-cover object-center sm:inset-6 sm:h-[calc(100%-3rem)] sm:w-[calc(100%-3rem)] sm:rounded-xl"
                            loading="lazy"
                          />
                        </div>
                      )}
                    </div>
                    <div className={`flex flex-col justify-center p-6 sm:p-9 lg:p-12 ${imageOnRight ? 'md:order-1' : ''}`}>
                      <div className="max-w-lg">
                        <h4 className="mb-4 text-2xl font-bold leading-snug text-brand-navy sm:text-3xl">
                          {highlight.title}
                        </h4>
                        <p className="text-base leading-7 text-gray-600">
                          {highlight.description}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="border-b border-brand-border py-16">
            <div className="mb-10 text-center">
              <h3 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
                Mission and vision
              </h3>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <article className="border border-brand-border bg-brand-slate p-6 text-center sm:p-8">
                <i className="fa-solid fa-bullseye mb-5 text-xl text-brand-orange" aria-hidden="true" />
                <h4 className="mb-2 text-base font-semibold text-brand-navy">Our Mission</h4>
                <p className="text-base leading-7 text-gray-600">
                  {companyOverview.mission}
                </p>
              </article>
              <article className="border border-brand-border bg-brand-slate p-6 text-center sm:p-8">
                <i className="fa-solid fa-eye mb-5 text-xl text-brand-orange" aria-hidden="true" />
                <h4 className="mb-2 text-base font-semibold text-brand-navy">Our Vision</h4>
                <p className="text-base leading-7 text-gray-600">
                  {companyOverview.vision}
                </p>
              </article>
            </div>
          </section>

          <section className="border-b border-brand-border py-16">
            <div className="mb-10 text-center">
              <h3 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
                Our Core Values
              </h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {companyOverview.values.map((val) => (
                <article key={val.title} className="flex h-full flex-col items-center border border-brand-border bg-brand-slate p-5 text-center sm:p-6">
                  <i className={`${val.icon} mb-5 text-xl text-brand-orange`} aria-hidden="true" />
                  <h4 className="mb-2 min-h-12 text-base font-semibold text-brand-navy">
                    {val.title}
                  </h4>
                  <p className="text-sm leading-6 text-gray-600">{val.description}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
