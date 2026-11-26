import React from 'react';
import { useSiteData } from '../context/SiteDataContext';
export default function About() {
  const { company: companyOverview } = useSiteData();

  if (!companyOverview) return null;

  const companyHighlights = [
    {
      title: 'Close to the operators who keep Zimbabwe moving',
      description:
        'Our outlets in Harare and Bulawayo give workshops, fleet operators, and transport businesses direct access to parts advice and practical counter service close to where they operate.',
      image: '/images/stylink-exterior.png',
      imageAlt: 'Stylink Truck Parts branch exterior',
    },
    {
      title: 'Experienced people behind every parts enquiry',
      description:
        'From identifying a replacement component to confirming availability and matching a request to the right truck, our team provides clear, hands-on support to help workshops resolve problems efficiently.',
      image: '/images/stylink-team-warehouse.png',
      imageAlt: 'Stylink team assisting customers in the warehouse',
    },
    {
      title: 'A dependable source for critical components',
      description:
        'We maintain a broad selection of heavy-duty Japanese truck spares, replacement components, and workshop supplies for everyday maintenance, urgent repairs, and fleet support.',
      image: '/images/stylink-parts-warehouse.png',
      imageAlt: 'Stylink truck and commercial parts stocked in the warehouse',
    },
  ];

  return (
    <section id="about" className="border-b border-brand-border bg-white py-14 sm:py-18 lg:py-20">
      <div className="site-container">
        <div className="mx-auto max-w-7xl">
          <header className="mb-14 grid gap-6 border-b border-brand-border pb-10 lg:grid-cols-2 lg:items-end lg:gap-12">
            <div>
              <h2 className="text-balance text-3xl font-bold leading-tight tracking-tight text-brand-navy sm:text-4xl">
                {companyOverview.title}
              </h2>
            </div>
            <div>
              <p className="text-base leading-7 text-gray-600 sm:text-lg">
                <strong className="text-brand-navy">{companyOverview.name}</strong>{' '}
                {companyOverview.description}
              </p>
            </div>
          </header>

          <section className="border-b border-brand-border pb-16">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h3 className="text-2xl font-bold leading-tight tracking-tight text-brand-navy sm:text-3xl">
                Parts, people and local service
              </h3>
            </div>

            <div className="space-y-8 sm:space-y-10">
              {companyHighlights.map((highlight, index) => {
                const imageOnRight = index % 2 === 1;
                return (
                  <article
                    key={highlight.title}
                    className="grid min-h-[24rem] grid-cols-1 items-stretch border border-brand-border bg-brand-slate md:grid-cols-[0.95fr_1.05fr] lg:min-h-[30rem]"
                  >
                    <div className={`relative aspect-[4/3] w-full overflow-hidden md:aspect-auto md:min-h-[24rem] lg:min-h-[30rem] ${imageOnRight ? 'md:order-2' : ''}`}>
                      <img
                        src={highlight.image}
                        alt={highlight.imageAlt}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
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
