import React from 'react';
import { useSiteData } from '../context/SiteDataContext';

export default function BrandsMarquee() {
  const { brands } = useSiteData();

  // Two copies keep the loop seamless without crowding the marquee with repeats.
  const repeatedLogos = [...brands, ...brands];

  if (brands.length === 0) return null;

  return (
    <section id="brands-marquee" className="py-6 sm:py-8 md:py-10 bg-white border-b border-brand-border overflow-hidden marquee-container">
      <div className="site-container mb-6 text-center">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
          Trusted Parts & Spares For Major Truck Brands
        </h4>
      </div>

      {/* Marquee Track */}
      <div className="site-container overflow-hidden">
        <div className="relative w-full flex overflow-hidden py-2">
          <div className="animate-marquee gap-8 sm:gap-10 md:gap-16 items-center">
            {repeatedLogos.map((brand, idx) => (
              <img
                key={`${brand.name}-${idx}`}
                src={brand.logoUrl}
                alt={brand.alt || `${brand.name} parts`}
                className="h-10 sm:h-12 md:h-16 lg:h-20 w-auto object-contain grayscale hover:grayscale-0 opacity-75 hover:opacity-100 transition-all duration-300"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
