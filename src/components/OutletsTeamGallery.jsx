import React, { useCallback, useEffect, useState } from "react";

const branchTeams = [
  {
    id: "harare",
    title: "Harare Team",
    description:
      "Meet our Harare branch team, ready to assist with heavy-duty commercial truck parts, counter inquiries, and fast order turnaround to keep your fleet moving.",
    images: [
      {
        src: "/images/Harare/outlet-storefront-04.jpg",
        alt: "Stylink Truck Parts Harare storefront and entrance",
      },
      {
        src: "/images/Harare/outlet-storefront-05.jpg",
        alt: "View into the Stylink Truck Parts Harare outlet",
      },
      {
        src: "/images/Harare/outlets-team-counter-03.jpg",
        alt: "Harare staff serving customers at the parts counter",
      },
      {
        src: "/images/Harare/outlets-team-counter-04.jpg",
        alt: "Harare team members at the customer service counter",
      },
      {
        src: "/images/Harare/outlets-team-shop-02.jpg",
        alt: "Harare team member beside the truck-parts display",
      },
    ],
  },
  {
    id: "bulawayo",
    title: "Bulawayo Team",
    description:
      "Our Bulawayo specialists are on hand to help identify the right components, check stock availability, and support operators across the region.",
    images: [
      {
        src: "/images/Bulawayo/outlet-storefront-01.jpeg",
        alt: "Stylink Bulawayo outlet storefront",
      },
      {
        src: "/images/Bulawayo/outlet-storefront-team-02.jpeg",
        alt: "Stylink Bulawayo team assisting customers outside the outlet",
      },
    ],
  },
  {
    id: "willowvale",
    title: "Willowvale Team",
    description:
      "Visit our Willowvale outlet where our experienced parts and showroom team keeps commercial components stocked and ready for walk-in pickups.",
    images: [
      {
        src: "/images/willovale/stylink-exterior.png",
        alt: "Stylink Truck Parts Willowvale exterior",
      },
      {
        src: "/images/willovale/stylink-team-counter.png",
        alt: "Willowvale staff member at the customer service counter",
      },
      {
        src: "/images/willovale/stylink-team-warehouse.png",
        alt: "Willowvale team in the parts warehouse",
      },
      {
        src: "/images/willovale/stylink-parts-warehouse.png",
        alt: "Stylink Willowvale parts warehouse",
      },
      {
        src: "/images/willovale/outlets-team-counter-06.jpeg",
        alt: "Willowvale customer service team member",
      },
      {
        src: "/images/willovale/outlets-team-warehouse-07.jpeg",
        alt: "Willowvale stocked parts warehouse",
      },
      {
        src: "/images/willovale/outlets-team-shop-06.jpeg",
        alt: "Willowvale team members in the parts showroom",
      },
    ],
  },
];

function TeamCarouselRow({ team, reverseLayout = false }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const totalSlides = team.images.length;

  const showNext = useCallback(() => {
    setCurrentSlide((current) => (current + 1) % totalSlides);
  }, [totalSlides]);

  const showPrev = useCallback(() => {
    setCurrentSlide((current) => (current - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const interval = window.setInterval(showNext, 5000);
    return () => window.clearInterval(interval);
  }, [isPaused, showNext, totalSlides]);

  return (
    <div className="site-container mb-20 sm:mb-28 lg:mb-36 last:mb-0">
      <div
        className={`grid w-full overflow-hidden border border-brand-border bg-brand-slate ${
          reverseLayout
            ? "md:grid-cols-[0.85fr_1.4fr]"
            : "md:grid-cols-[1.4fr_0.85fr]"
        }`}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Image Carousel */}
        <div
          className={`relative min-h-64 overflow-hidden p-4 sm:min-h-80 sm:p-5 md:min-h-[34rem] ${
            reverseLayout ? "md:order-2" : "md:order-1"
          }`}
          role="group"
          aria-label={`${team.title} photo gallery`}
        >
          {team.images.map((image, index) => (
            <div
              key={image.src}
              className={`absolute inset-4 flex items-center justify-center transition-opacity duration-700 sm:inset-5 ${
                currentSlide === index
                  ? "opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
              aria-hidden={currentSlide !== index}
            >
              <img
                src={image.src}
                alt={image.alt}
                className="h-full w-full rounded-lg object-cover object-center sm:rounded-xl"
                loading={index === 0 ? "eager" : "lazy"}
              />
            </div>
          ))}

          {/* Prev / Next Controls */}
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={showPrev}
                className="absolute left-6 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-brand-navy/75 text-white transition hover:bg-brand-navy sm:left-8"
                aria-label={`Previous ${team.title} photo`}
              >
                &#8249;
              </button>
              <button
                type="button"
                onClick={showNext}
                className="absolute right-6 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-brand-navy/75 text-white transition hover:bg-brand-navy sm:right-8"
                aria-label={`Next ${team.title} photo`}
              >
                &#8250;
              </button>
            </>
          )}

          {/* Pagination Dots */}
          <div className="absolute bottom-7 left-1/2 z-10 flex max-w-full -translate-x-1/2 flex-wrap justify-center gap-2 px-4">
            {team.images.map((image, index) => (
              <button
                key={image.src}
                type="button"
                onClick={() => setCurrentSlide(index)}
                className={`h-2.5 rounded-full transition-all ${
                  currentSlide === index
                    ? "w-8 bg-brand-orange"
                    : "w-2.5 bg-white/70 hover:bg-white"
                }`}
                aria-label={`Go to ${team.title} photo ${index + 1}`}
                aria-current={currentSlide === index ? "true" : undefined}
              />
            ))}
          </div>
        </div>

        {/* Text Content */}
        <div
          className={`flex flex-col justify-center p-6 sm:p-8 lg:p-12 ${
            reverseLayout ? "md:order-1" : "md:order-2"
          }`}
        >
          <h2 className="max-w-lg text-2xl font-bold leading-tight tracking-tight text-brand-navy sm:text-3xl">
            {team.title}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-gray-600">
            {team.description}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function OutletsTeamGallery() {
  return (
    <section className="bg-white pt-2 pb-12 sm:pt-4 sm:pb-16 lg:pt-6 lg:pb-20">
      {branchTeams.map((team, idx) => (
        <TeamCarouselRow
          key={team.id}
          team={team}
          reverseLayout={idx % 2 === 1}
        />
      ))}
    </section>
  );
}
