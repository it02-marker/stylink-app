import React from 'react';
import { Link } from 'react-router-dom';

export default function TeamSection() {
  return (
    <section className="bg-white py-14 sm:py-18 lg:py-20">
      <div className="site-container">
        <div className="mx-auto grid max-w-7xl overflow-hidden border border-brand-border bg-brand-slate md:grid-cols-2">
          <div className="relative min-h-64 sm:min-h-80 md:min-h-[28rem]">
            <img
              src="/images/stylink-team-counter.png"
              alt="Stylink Truck Parts team at the customer service counter"
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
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
