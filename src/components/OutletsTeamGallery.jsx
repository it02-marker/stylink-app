import React, { useCallback, useEffect, useState } from 'react';

const outletsTeamImages = [
  {
    src: '/images/outlet-storefront-01.jpg',
    alt: 'Stylink Truck Parts storefront and entrance',
  },
  {
    src: '/images/outlet-storefront-02.jpg',
    alt: 'View into the Stylink Truck Parts outlet',
  },
  {
    src: '/images/outlet-storefront-03.jpg',
    alt: 'Stylink outlet entrance with a team member inside',
  },
  {
    src: '/images/outlet-storefront-04.jpg',
    alt: 'Stylink Truck Parts store entrance and counter',
  },
  {
    src: '/images/outlet-storefront-05.jpg',
    alt: 'Inside view of the Stylink Truck Parts outlet',
  },
  {
    src: '/images/outlets-team-shop-02.jpg',
    alt: 'Stylink team member beside the truck-parts display',
  },
  {
    src: '/images/outlets-team-counter-01.jpg',
    alt: 'Stylink staff serving customers at the parts counter',
  },
  {
    src: '/images/outlets-team-counter-02.jpg',
    alt: 'Stylink team members at the customer service counter',
  },
  {
    src: '/images/outlets-team-counter-03.jpg',
    alt: 'Stylink team member helping a customer at the parts counter',
  },
  {
    src: '/images/outlets-team-shop-03.jpg',
    alt: 'Stylink team members by the truck-parts display',
  },
  {
    src: '/images/outlets-team-shop-04.jpg',
    alt: 'Stylink staff in front of the stocked parts display',
  },
  {
    src: '/images/outlets-team-shop-05.jpg',
    alt: 'Stylink team members in the parts showroom',
  },
  {
    src: '/images/outlets-team-shop-06.jpg',
    alt: 'Stylink staff beside commercial truck components',
  },
  {
    src: '/images/outlets-team-shop-07.jpg',
    alt: 'Stylink team members in the truck-parts shop',
  },
  {
    src: '/images/outlets-team-counter-04.jpg',
    alt: 'Stylink staff member at the customer service counter',
  },
  {
    src: '/images/outlets-team-counter-05.jpg',
    alt: 'Stylink staff serving customers at the parts counter',
  },
];

export default function OutletsTeamGallery() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const showNext = useCallback(() => {
    setCurrentSlide((current) => (current + 1) % outletsTeamImages.length);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(showNext, 5000);
    return () => window.clearInterval(interval);
  }, [showNext]);

  return (
    <section className="bg-white py-8 sm:py-10 lg:py-12">
      <div className="site-container">
        <div className="grid w-full overflow-hidden border border-brand-border bg-brand-slate md:grid-cols-[1.6fr_0.7fr]">
          <div
            className="relative min-h-72 overflow-hidden p-4 sm:min-h-96 sm:p-6 md:min-h-[42rem]"
            role="group"
            aria-label="Outlet and team photo gallery"
          >
            {outletsTeamImages.map((image, index) => (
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
              {outletsTeamImages.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => setCurrentSlide(index)}
                  className={`h-2.5 transition-all ${
                    currentSlide === index
                      ? 'w-8 bg-brand-orange'
                      : 'w-2.5 bg-white/70 hover:bg-white'
                  }`}
                  aria-label={`Go to team photo ${index + 1}`}
                  aria-current={currentSlide === index ? 'true' : undefined}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
            <h2 className="max-w-lg text-2xl font-bold leading-tight tracking-tight text-brand-navy sm:text-3xl">
              Our outlets and team
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-gray-600">
              Take a look inside our outlet and meet the people ready to help
              with your truck parts needs. Our team is here to identify the
              right components and keep your vehicles moving.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
