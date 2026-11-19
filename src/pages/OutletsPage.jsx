import React, { useState } from 'react';
import OutletsHero from '../components/OutletsHero';
import BrandsMarquee from '../components/BrandsMarquee';
import { useSiteData } from '../context/SiteDataContext';
export default function OutletsPage() {
  const { contactInfo, branches } = useSiteData();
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
      <BrandsMarquee />

      {/* Branch Details & Service Information */}
      <section className="py-20 bg-gray-50">
        <div className="site-container">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-brand-navy uppercase tracking-tight">
              Fast Commercial Spares Dispatch
            </h2>
            <p className="text-gray-600 mt-4 text-base">
              All branches maintain stock of OEM and replacement parts for quick collection or same-day dispatch 
              to major towns, mines, farms, and transport depots across Zimbabwe.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
              <div className="w-12 h-12 bg-orange-100 text-brand-orange rounded-xl flex items-center justify-center text-xl mb-6">
                <i className="fa-solid fa-clock"></i>
              </div>
              <h3 className="text-lg font-bold text-brand-navy uppercase mb-3">Operating Hours</h3>
              <ul className="grid gap-2 text-sm text-gray-600">
                <li className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3">
                  <span>Monday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 5:00 PM</strong>
                </li>
                <li className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3">
                  <span>Tuesday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 5:00 PM</strong>
                </li>
                <li className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3">
                  <span>Wednesday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 5:00 PM</strong>
                </li>
                <li className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3">
                  <span>Thursday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 5:00 PM</strong>
                </li>
                <li className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3">
                  <span>Friday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 5:00 PM</strong>
                </li>
                <li className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3">
                  <span>Saturday</span>
                  <strong className="whitespace-nowrap text-brand-navy">8:00 AM - 1:00 PM</strong>
                </li>
                <li className="flex flex-col justify-center gap-1 rounded-xl bg-gray-50 px-4 py-3 text-gray-400">
                  <span>Sunday & Holidays</span>
                  <span>Emergency dispatch on request</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
              <div className="w-12 h-12 bg-orange-100 text-brand-orange rounded-xl flex items-center justify-center text-xl mb-6">
                <i className="fa-solid fa-truck-ramp-box"></i>
              </div>
              <h3 className="text-lg font-bold text-brand-navy uppercase mb-3">Countrywide Logistics</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Breakdown outside town? We partner with trusted courier and bus logistics services 
                to ensure urgent spares reach Mutare, Gweru, Masvingo, Chinhoyi, and Beitbridge within hours.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
              <div className="w-12 h-12 bg-orange-100 text-brand-orange rounded-xl flex items-center justify-center text-xl mb-6">
                <i className="fa-solid fa-headset"></i>
              </div>
              <h3 className="text-lg font-bold text-brand-navy uppercase mb-3">Parts Matching Help</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Not sure about the part number? Send a photo or description to our dedicated technical WhatsApp line.
              </p>
              <a
                href={contactInfo.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-emerald-600 uppercase tracking-wider hover:underline flex items-center gap-1.5"
              >
                <i className="fa-brands fa-whatsapp text-sm"></i>
                <span>Open WhatsApp Support</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="leave-message" className="bg-white py-16 sm:py-20">
        <div className="site-container">
          <div className="mx-auto grid max-w-6xl gap-8 rounded-3xl border border-gray-200 bg-gray-50 p-5 shadow-sm sm:p-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12 lg:p-12">
            <div className="flex flex-col justify-center">
              <span className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-brand-orange">
                We’re here to help
              </span>
              <h2 className="text-3xl font-extrabold uppercase tracking-tight text-brand-navy sm:text-4xl">
                Leave a Message
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-gray-600 sm:text-base">
                Tell us what you need and our team will get back to you about parts, availability, or your nearest outlet.
              </p>
              <div className="mt-6 flex items-center gap-3 text-sm font-semibold text-brand-navy">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-brand-orange">
                  <i className="fa-solid fa-comments" aria-hidden="true"></i>
                </span>
                We’ll connect you with the right team.
              </div>
            </div>

            <form onSubmit={handleMessageSubmit} className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-5 sm:grid-cols-2 sm:p-6">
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
