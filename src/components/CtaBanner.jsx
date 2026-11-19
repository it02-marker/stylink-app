import React from 'react';

export default function CtaBanner() {
  return (
    <section className="bg-white py-10 md:py-14">
      <div className="site-container">
        <div className="mx-auto flex min-h-[320px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-brand-border bg-brand-slate md:min-h-[360px]">
          <p className="px-6 pt-6 text-center text-sm font-bold uppercase tracking-widest text-brand-orange sm:px-8 md:px-10 md:pt-8">
            Message to our Partners
          </p>
          <blockquote className="p-6 pt-2 text-center text-xl font-bold italic leading-relaxed text-brand-navy sm:px-8 sm:pb-8 md:px-10 md:pt-4 md:text-2xl">
            &quot;Thank you for choosing us as Stylink. Your trust and support drive us to deliver quality parts and excellent service every day. We appreciate you!&quot;
          </blockquote>
        </div>
      </div>
    </section>
  );
}
