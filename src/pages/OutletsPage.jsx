import React, { useState } from 'react';
import OutletsHero from '../components/OutletsHero';
import OutletsTeamGallery from '../components/OutletsTeamGallery';
import { useSiteData } from '../context/SiteDataContext';
import { contactInfo } from '../data/siteContent';
export default function OutletsPage() {
  const { branches } = useSiteData();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState(null);

  const handleMessageSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmissionMessage(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      branchId: formData.get('branchId') || undefined,
      partDetails: formData.get('message'),
    };

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Your message could not be sent. Please try again.');
      }

      form.reset();
      setSubmissionMessage({ type: 'success', text: 'Thanks for your message. Our team will be in touch soon.' });
    } catch (error) {
      setSubmissionMessage({ type: 'error', text: error.message || 'Your message could not be sent. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <OutletsHero />

      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="site-container">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
              Find your nearest outlet
            </h2>
            <p className="mt-3 text-base leading-7 text-gray-600">
              Visit a branch for parts advice and counter service. Call ahead to check availability or arrange collection.
            </p>
          </div>

          <div className="grid items-stretch gap-5 md:grid-cols-3">
            {branches.map((branch) => {
              const address = branch.addressLines?.filter(Boolean).join(', ')
                || [branch.address?.street, branch.address?.suburb, branch.address?.city].filter(Boolean).join(', ');
              const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

              return (
                <article key={branch._id} className="flex min-h-56 h-full flex-col bg-brand-slate p-6 sm:p-7 lg:p-8">
                  <div className="mb-5 flex h-10 w-10 shrink-0 items-center justify-center bg-white text-brand-orange">
                    <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
                  </div>
                  <h3 className="text-lg font-bold text-brand-navy">{branch.name}</h3>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-gray-600">{address}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-brand-border pt-5">
                    <a href={branch.telLink} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-navy hover:text-brand-orange">
                      <i className="fa-solid fa-phone text-xs text-brand-orange" aria-hidden="true"></i>
                      {branch.phone}
                    </a>
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-brand-navy hover:text-brand-orange"
                    >
                      Directions
                      <i className="fa-solid fa-arrow-up-right-from-square text-xs" aria-hidden="true"></i>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <OutletsTeamGallery />

      <section className="bg-white pb-8 pt-16 sm:pb-10 sm:pt-20">
        <div className="site-container">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
              Fast Commercial Spares Dispatch
            </h2>
            <p className="mt-3 text-base leading-7 text-gray-600">
              All branches maintain stock of OEM and replacement parts for quick collection or same-day dispatch
                to major towns, mines, farms, and transport depots across Zimbabwe.
              </p>
            </div>
          </div>
      </section>

      <section className="border-y border-brand-border bg-brand-slate py-12 sm:py-16">
        <div className="site-container">
          <div className="mx-auto grid max-w-7xl items-stretch gap-5 lg:grid-cols-2 lg:gap-8">
            <article aria-labelledby="operating-hours-heading" className="border border-brand-border bg-white p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-center gap-3">
                <i className="fa-solid fa-clock text-lg text-brand-orange" aria-hidden="true"></i>
                <h2 id="operating-hours-heading" className="text-lg font-bold text-brand-navy">Operating Hours</h2>
              </div>
              <ul className="grid divide-y divide-brand-border text-sm text-gray-600 sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0">
                <li className="flex items-center justify-between gap-4 border-b border-brand-border py-3">
                  <span>Monday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 5:00 PM</strong>
                </li>
                <li className="flex items-center justify-between gap-4 border-b border-brand-border py-3">
                  <span>Tuesday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 5:00 PM</strong>
                </li>
                <li className="flex items-center justify-between gap-4 border-b border-brand-border py-3">
                  <span>Wednesday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 5:00 PM</strong>
                </li>
                <li className="flex items-center justify-between gap-4 border-b border-brand-border py-3">
                  <span>Thursday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 5:00 PM</strong>
                </li>
                <li className="flex items-center justify-between gap-4 border-b border-brand-border py-3">
                  <span>Friday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 5:00 PM</strong>
                </li>
                <li className="flex items-center justify-between gap-4 border-b border-brand-border py-3">
                  <span>Saturday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 1:00 PM</strong>
                </li>
                    <li className="flex flex-col gap-1 py-3 text-gray-500 sm:col-span-2">
                    <span>Sunday &amp; Holidays</span>
                    <span>Emergency dispatch on request</span>
                    </li>
                  </ul>
                </article>

                <div className="grid gap-5">
                  <article aria-labelledby="logistics-heading" className="grid items-start gap-5 border border-brand-border bg-white p-6 sm:grid-cols-[3.5rem_1fr] sm:gap-6 sm:p-8">
                    <div className="flex h-12 w-12 items-center justify-center bg-brand-slate text-brand-orange">
                    <i className="fa-solid fa-truck-ramp-box text-xl" aria-hidden="true"></i>
                    </div>
                    <div>
                    <h2 id="logistics-heading" className="mb-3 text-lg font-bold text-brand-navy">Countrywide Logistics</h2>
                    <p className="max-w-4xl text-sm leading-7 text-gray-600">
                      Breakdown outside town? We partner with trusted courier and bus logistics services
                      to ensure urgent spares reach Mutare, Gweru, Masvingo, Chinhoyi, and Beitbridge within hours.
                    </p>
                    </div>
                  </article>

                  <article aria-labelledby="parts-help-heading" className="grid items-start gap-5 border border-brand-border bg-white p-6 sm:grid-cols-[3.5rem_1fr] sm:gap-6 sm:p-8">
                    <div className="flex h-12 w-12 items-center justify-center bg-brand-slate text-brand-orange">
                    <i className="fa-solid fa-headset text-xl" aria-hidden="true"></i>
                    </div>
                    <div>
                    <h2 id="parts-help-heading" className="mb-3 text-lg font-bold text-brand-navy">Parts Matching Help</h2>
                    <p className="mb-4 max-w-4xl text-sm leading-7 text-gray-600">
                      Not sure about the part number? Send a photo or description to our dedicated technical WhatsApp line.
                    </p>
                    <a
                      href={contactInfo.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline"
                    >
                      <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
                      <span>Open WhatsApp Support</span>
                    </a>
                    </div>
                  </article>
                </div>
              </div>
        </div>
      </section>

      <section className="border-y border-brand-border bg-brand-slate py-16 sm:py-20 lg:py-24">
        <div className="site-container">
          <div className="mx-auto grid max-w-7xl items-start gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
            <div className="flex flex-col justify-center lg:py-8">
              <h2 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
                Talk to our team
              </h2>
              <p className="mt-4 max-w-md text-base leading-7 text-gray-600">
                Tell us what you need and our team will get back to you about parts, availability, or your nearest outlet.
              </p>
              <div className="mt-6 flex items-center gap-3 text-sm font-semibold text-brand-navy">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-brand-border bg-white text-brand-orange">
                  <i className="fa-solid fa-comments" aria-hidden="true"></i>
                </span>
                We’ll connect you with the right team.
              </div>
            </div>

            <form id="leave-message" onSubmit={handleMessageSubmit} className="grid gap-x-5 gap-y-5 border border-brand-border bg-white p-5 sm:grid-cols-2 sm:p-7 lg:gap-x-6 lg:gap-y-6 lg:p-9">
              <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-600">
                Your name
                <span className="relative">
                  <i className="fa-regular fa-user pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" aria-hidden="true"></i>
                  <input
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={120}
                    className="min-h-11 w-full rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-3 text-sm font-normal normal-case tracking-normal text-gray-900 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20"
                    placeholder="Name"
                  />
                </span>
              </label>
              <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-600">
                Phone number
                <span className="relative">
                  <i className="fa-solid fa-phone pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400" aria-hidden="true"></i>
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    maxLength={40}
                    className="min-h-11 w-full rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-3 text-sm font-normal normal-case tracking-normal text-gray-900 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20"
                    placeholder="Phone number"
                  />
                </span>
              </label>
              <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-600">
                Email <span className="font-normal normal-case tracking-normal text-gray-400">Optional</span>
                <span className="relative">
                  <i className="fa-regular fa-envelope pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" aria-hidden="true"></i>
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    className="min-h-11 w-full rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-3 text-sm font-normal normal-case tracking-normal text-gray-900 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20"
                    placeholder="you@example.com"
                  />
                </span>
              </label>
              <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-600">
                Preferred outlet <span className="font-normal normal-case tracking-normal text-gray-400">Optional</span>
                <span className="relative">
                  <i className="fa-solid fa-location-dot pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" aria-hidden="true"></i>
                  <select
                    name="branchId"
                    defaultValue=""
                    className="min-h-11 w-full appearance-none rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-3 text-sm font-normal normal-case tracking-normal text-gray-900 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20"
                  >
                    <option value="">Any outlet</option>
                    {branches.map((branch) => (
                      <option key={branch._id} value={branch._id}>{branch.name}</option>
                    ))}
                  </select>
                </span>
              </label>
              <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-600 sm:col-span-2">
                Message
                <span className="relative">
                  <i className="fa-regular fa-message pointer-events-none absolute left-3 top-3 text-sm text-gray-400" aria-hidden="true"></i>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    maxLength={3000}
                    className="w-full resize-y rounded-lg border border-gray-300 bg-gray-50 py-2.5 pl-9 pr-3 text-sm font-normal normal-case tracking-normal text-gray-900 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20"
                    placeholder="Tell us what part or assistance you need..."
                  />
                </span>
              </label>
              <div className="sm:col-span-2">
                {submissionMessage && (
                  <p
                    className={`mb-3 text-sm ${submissionMessage.type === 'success' ? 'text-emerald-700' : 'text-red-700'}`}
                    role="status"
                    aria-live="polite"
                  >
                    {submissionMessage.text}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-orange px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-orange-700 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
                >
                  <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                  {!isSubmitting && <i className="fa-solid fa-paper-plane" aria-hidden="true"></i>}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
