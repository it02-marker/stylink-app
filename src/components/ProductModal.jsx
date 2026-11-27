import React, { useEffect } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { buildWhatsAppLink } from '../utils/contactLinks';
export default function ProductModal({ item, onClose, contactInfo, onCopyOem, copiedId }) {
  const { brandLogosMap } = useSiteData();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!item) return null;

  const whatsappMsg = `Hi Stylink Truck Parts, I am inquiring about the ${item.brand || ''} ${item.name || ''} (OEM: ${item.oemNumber || 'N/A'}). Is this part available?`;
  const whatsappLink = buildWhatsAppLink(contactInfo?.whatsappUrl, whatsappMsg);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white border border-gray-300 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-brand-navy text-white px-5 py-4 flex items-center justify-between sticky top-0 z-10 border-b border-brand-orange/40">
          <div className="flex items-center gap-2.5">
            {item.brand && (
              <span className="bg-brand-orange text-white text-[10px] font-black uppercase px-2 py-0.5 tracking-wider">
                {item.brand}
              </span>
            )}
            <span className="text-xs text-gray-300 uppercase tracking-widest font-semibold hidden sm:inline">
              Part Details
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-none bg-white/10 hover:bg-brand-orange text-white flex items-center justify-center transition"
            aria-label="Close modal"
          >
            <i className="fa-solid fa-xmark text-base"></i>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Main Visual & Key Data */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Image */}
            <div className="relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-white p-3 group flex items-center justify-center">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500">
                  <i className="fa-solid fa-truck text-4xl"></i>
                </div>
              )}

              {/* Brand Logo overlay in the top corner of the modal image */}
              {item.brand && (
                <div className="absolute left-2 top-2 flex h-10 max-w-[120px] items-center justify-center rounded-lg border border-gray-200 bg-white/90 p-1.5 shadow-sm backdrop-blur-sm">
                  {brandLogosMap[item.brand] ? (
                    <img
                      src={brandLogosMap[item.brand]}
                      alt=""
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-[10px] font-black text-brand-navy uppercase tracking-wider">
                      {item.brand}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Quick Specs */}
            <div className="flex flex-col items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-center">
              <div>
                <h3 className="text-base sm:text-lg font-black text-brand-navy uppercase leading-snug">
                  {item.name}
                </h3>
                {item.category && (
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                    Category: <span className="text-brand-orange font-bold">{item.category}</span>
                  </p>
                )}
              </div>

              {/* OEM Code Box */}
              {item.oemNumber && (
                <div className="w-full space-y-1 rounded-xl border border-gray-200 bg-gray-50 p-3">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                    OEM / Part Number
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs sm:text-sm font-extrabold text-brand-navy select-all break-all">
                      {item.oemNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => onCopyOem && onCopyOem(item.id, item.oemNumber)}
                      className="px-2.5 py-1 rounded-lg bg-white border border-gray-300 hover:border-brand-orange text-gray-700 hover:text-brand-orange text-[10px] font-bold uppercase transition flex items-center gap-1 shrink-0"
                      title="Copy OEM"
                    >
                      <i
                        className={`fa-regular ${
                          copiedId === item.id ? 'fa-circle-check text-emerald-600' : 'fa-copy'
                        }`}
                      ></i>
                      <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons inside Quick Specs */}
              <div className="grid w-full grid-cols-1 gap-3 pt-1">
                {whatsappLink && <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-12 rounded-xl border border-emerald-100 bg-emerald-50/50 px-4 py-3 text-xs font-bold uppercase tracking-wide text-emerald-700 transition-colors hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 flex items-center justify-center gap-2 text-center"
                >
                  <i className="fa-brands fa-whatsapp text-base"></i>
                  <span>Ask about availability</span>
                </a>}
                {contactInfo?.primaryTel && (
                  <a
                    href={contactInfo.primaryTel}
                    className="min-h-12 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-xs font-bold uppercase tracking-wide text-brand-navy transition-colors hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy flex items-center justify-center gap-2 text-center"
                  >
                    <i className="fa-solid fa-phone text-sm"></i>
                    <span>Call sales desk</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Detailed Info Sections */}
          <div className="grid gap-3 border-t border-gray-200 pt-4">
            {/* Compatibility */}
            {item.compatibility && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5 mb-1">
                  <i className="fa-solid fa-truck-moving text-amber-700"></i>
                  Vehicle Compatibility
                </h4>
                <p className="text-xs text-gray-700 font-medium leading-relaxed">
                  {item.compatibility}
                </p>
              </div>
            )}

            {/* Full Description */}
            {item.description && (
              <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-4">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-brand-navy">
                  Part Specification & Description
                </h4>
                <p className="rounded-lg bg-gray-50 p-3 text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-100 px-5 py-3 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-500">
          <span>* Genuine and OEM certified parts for commercial Japanese fleets.</span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold uppercase text-brand-navy hover:text-brand-orange transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
