import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';
import { buildWhatsAppLink } from '../utils/contactLinks';
import { DEFAULT_PRODUCT_IMAGE } from '../data/productAssets';
export default function ProductDetailPage() {
  const { catalogItems, brandLogosMap, contactInfo, loading } = useSiteData();

  const { id } = useParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [copiedRelatedId, setCopiedRelatedId] = useState(null);
  const relatedScrollRef = useRef(null);
  const scrollbarTrackRef = useRef(null);
  const [scrollbar, setScrollbar] = useState({
    thumbSize: 100,
    position: 0,
    hasOverflow: false,
  });

  const updateScrollbar = useCallback(() => {
    const scroller = relatedScrollRef.current;
    if (!scroller) return;

    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    setScrollbar({
      thumbSize: maxScroll > 0
        ? (scroller.clientWidth / scroller.scrollWidth) * 100
        : 100,
      position: maxScroll > 0 ? (scroller.scrollLeft / maxScroll) * 100 : 0,
      hasOverflow: maxScroll > 0,
    });
  }, []);

  const handleScrollbarClick = (event) => {
    const track = scrollbarTrackRef.current;
    const scroller = relatedScrollRef.current;
    if (!track || !scroller) return;

    const trackRect = track.getBoundingClientRect();
    const clickRatio = (event.clientX - trackRect.left) / trackRect.width;
    scroller.scrollTo({
      left: clickRatio * (scroller.scrollWidth - scroller.clientWidth),
      behavior: 'smooth',
    });
  };

  // Scroll to top when product changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  useEffect(() => {
    const scroller = relatedScrollRef.current;
    if (!scroller) return undefined;

    updateScrollbar();
    const resizeObserver = new ResizeObserver(updateScrollbar);
    resizeObserver.observe(scroller);
    window.addEventListener('resize', updateScrollbar);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateScrollbar);
    };
  }, [updateScrollbar, catalogItems, id]);

  // Find product
  const product = catalogItems.find((item) => item.id === id);

  // If not found, fallback to first item or back to catalog
  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <div className="w-16 h-16 bg-orange-100 text-brand-orange flex items-center justify-center text-2xl">
          <i className="fa-solid fa-triangle-exclamation"></i>
        </div>
        <h2 className="text-2xl font-black text-brand-navy uppercase">Part Not Found</h2>
        <p className="text-gray-500 max-w-md">
          The spare part you are looking for may have been moved or updated.
        </p>
        <Link
          to="/catalog"
          className="px-6 py-3 bg-brand-orange text-white font-bold text-xs uppercase tracking-wider hover:bg-orange-700 transition"
        >
          Back to Catalogue
        </Link>
      </div>
    );
  }

  // Related products (same category or brand, excluding current product)
  const relatedItems = catalogItems.filter(
    (item) => item.id !== product.id && (item.category === product.category || item.brand === product.brand)
  );

  // If few related items, pad with remaining catalog items so marquee looks great
  const finalRelated = (
    relatedItems.length >= 4
      ? relatedItems
      : [...relatedItems, ...catalogItems.filter((i) => i.id !== product.id && !relatedItems.includes(i))]
  ).slice(0, 10);

  const handleCopyOem = () => {
    if (product.oemNumber) {
      navigator.clipboard.writeText(product.oemNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const whatsappMsg = `Hi Stylink Truck Parts, I am inquiring about the ${product.brand || ''} ${product.name || ''} (OEM: ${product.oemNumber || 'N/A'}). Please confirm availability and pricing.`;
  const whatsappLink = buildWhatsAppLink(contactInfo?.whatsappUrl, whatsappMsg);
  const getRelatedWhatsAppLink = (item) => {
    const message = `Hello, I would like to check availability and price for: ${item.name} (${item.brand}, OEM: ${item.oemNumber}).`;
    return buildWhatsAppLink(contactInfo?.whatsappUrl, message);
  };

  if (loading) return <div className="py-32 text-center text-gray-600">Loading part details...</div>;
  return (
    <div className="bg-white min-h-screen">
      {/* Breadcrumb Bar */}
      <div className="bg-gray-50 border-b border-brand-border">
        <div className="site-container py-3.5 flex items-center justify-between">
          <nav className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider">
            <Link to="/" className="text-brand-orange hover:underline">
              Home
            </Link>
            <span className="text-gray-300">/</span>
            <Link to="/catalog" className="text-brand-orange hover:underline">
              Catalogue
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-700 font-bold truncate max-w-xs sm:max-w-md">
              {product.name}
            </span>
          </nav>
          <button
            type="button"
            onClick={() => navigate('/catalog')}
            className="text-xs font-bold uppercase text-gray-500 hover:text-brand-orange transition flex items-center gap-1.5"
          >
            <i className="fa-solid fa-arrow-left text-[10px]"></i>
            <span className="hidden sm:inline">Back to Catalogue</span>
          </button>
        </div>
      </div>

      {/* Main Full-Width Product Showcase Section */}
      <section className="py-10 md:py-16">
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* Left Column: Product Image Display (lg: 5 cols) */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full p-6 sm:p-10 flex items-center justify-center relative min-h-[360px] sm:min-h-[460px] group">
                {product.brand && (
                  <div className="absolute top-4 left-4 bg-white/95 px-3 py-1.5 shadow-md border border-gray-200 flex items-center justify-center h-9 max-w-[110px] backdrop-blur-sm z-10">
                    {brandLogosMap[product.brand] ? (
                      <img
                        src={brandLogosMap[product.brand]}
                        alt=""
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-[11px] font-black text-brand-navy uppercase tracking-widest">
                        {product.brand}
                      </span>
                    )}
                  </div>
                )}
                <img
                  src={product.image || DEFAULT_PRODUCT_IMAGE}
                  alt={product.name}
                  className="max-h-[320px] sm:max-h-[400px] w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="text-[11px] text-gray-400 uppercase tracking-widest mt-3 text-center">
                * Genuine & OEM heavy-duty Japanese commercial replacement unit
              </p>
            </div>

            {/* Right Column: Product Info & Actions (lg: 7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Brand Tag */}
              <div>
                <span className="text-brand-orange text-sm font-black uppercase tracking-widest block mb-2">
                  {product.brand}
                </span>
                <h1 className="text-2xl sm:text-4xl font-black text-brand-navy uppercase tracking-tight leading-tight">
                  {product.name}
                </h1>
              </div>

              {/* Price / Quote Banner */}
              <div className="bg-slate-50 border border-gray-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-black text-brand-orange">

                  </span>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    / Direct Stock
                  </span>
                </div>
                <div className="text-[11px] text-gray-600 uppercase font-semibold">
                  Zimbabwe Branch Collection & Nationwide Delivery
                </div>
              </div>

              {/* Description */}
              {product.description && (
                <div className="text-gray-600 text-sm sm:text-base leading-relaxed">
                  {product.description}
                </div>
              )}

              {/* Specifications Table (TyreZim style) */}
              <div className="border border-gray-200 divide-y divide-gray-200">
                {product.oemNumber && (
                  <div className="flex justify-between items-center px-4 py-3 bg-white text-xs sm:text-sm">
                    <span className="font-bold text-brand-navy uppercase">OEM / Part Number</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-brand-orange text-xs sm:text-sm">
                        {product.oemNumber}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyOem}
                        className="px-2 py-0.5 bg-gray-100 hover:bg-brand-orange hover:text-white text-gray-600 text-[10px] font-bold uppercase transition border border-gray-200"
                        title="Copy OEM"
                      >
                        <i
                          className={`fa-regular ${
                            copied ? 'fa-circle-check text-emerald-600' : 'fa-copy'
                          }`}
                        ></i>
                        <span className="ml-1">{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {product.category && (
                  <div className="flex justify-between items-center px-4 py-3 bg-slate-50/70 text-xs sm:text-sm">
                    <span className="font-bold text-brand-navy uppercase">Category</span>
                    <span className="font-semibold text-gray-800 capitalize">
                      {product.category}
                    </span>
                  </div>
                )}

                {product.compatibility && (
                  <div className="flex justify-between items-center px-4 py-3 bg-white text-xs sm:text-sm">
                    <span className="font-bold text-brand-navy uppercase">Truck Compatibility</span>
                    <span className="font-semibold text-gray-800 text-right max-w-xs">
                      {product.compatibility}
                    </span>
                  </div>
                )}
              </div>

              {/* Call-To-Action Inquiries */}
              <div className="pt-4 flex flex-col sm:flex-row gap-3">
                {whatsappLink && <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 rounded-lg bg-transparent px-6 py-4 text-xs font-black uppercase tracking-wider text-emerald-700 transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 flex items-center justify-center gap-2 text-center sm:text-sm"
                >
                  <i className="fa-brands fa-whatsapp text-lg"></i>
                  <span>Enquire Pricing on WhatsApp</span>
                </a>}
                {contactInfo?.primaryTel && (
                  <a
                    href={contactInfo.primaryTel}
                    className="rounded-lg bg-transparent px-6 py-4 text-xs font-black uppercase tracking-wider text-brand-navy transition hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy flex items-center justify-center gap-2 text-center sm:text-sm"
                  >
                    <i className="fa-solid fa-phone text-sm"></i>
                    <span>Call Sales Desk</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Underneath: Moving Marquee of Related Catalogue Items */}
      <section className="py-12 bg-slate-50 border-t border-brand-border overflow-hidden marquee-container">
        <div className="site-container mb-8 flex flex-col items-center gap-3 text-center">
          <div>
            <span className="text-xs sm:text-sm font-black uppercase text-brand-orange tracking-widest block">
              Related Spares
            </span>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-brand-navy uppercase tracking-tight">
              More {product.brand} & {product.category} Parts
            </h3>
          </div>
          <Link
            to="/catalog"
            className="text-sm sm:text-base font-bold uppercase text-brand-navy hover:text-brand-orange transition flex items-center justify-center gap-2"
          >
            <span>View All Catalogue Items</span>
            <i className="fa-solid fa-arrow-right text-xs"></i>
          </Link>
        </div>

        {/* Horizontally scrollable related product cards */}
        <div className="site-container">
          <div
            id="related-spares-scroll"
            ref={relatedScrollRef}
            onScroll={updateScrollbar}
            className="hide-native-scrollbar flex snap-x snap-mandatory gap-8 overflow-x-auto py-5"
          >
              {finalRelated.map((item) => (
                <Link
                  key={item.id}
                  to={`/catalog/${item.id}`}
                  className="group flex w-72 shrink-0 snap-start flex-col rounded-2xl border border-gray-200 bg-white p-3 text-center shadow-sm transition-shadow duration-200 @container hover:shadow-lg sm:w-80"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl">
                    {item.brand && (
                      <div className="absolute left-2 top-2 z-10 flex h-[clamp(1rem,8cqw,1.5rem)] max-w-[clamp(3rem,24cqw,5rem)] items-center justify-center rounded bg-white/90 p-1">
                        {brandLogosMap[item.brand] ? (
                          <img src={brandLogosMap[item.brand]} alt="" className="max-h-full max-w-full object-contain" />
                        ) : (
                          <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-black uppercase tracking-wider text-brand-orange">
                            {item.brand}
                          </span>
                        )}
                      </div>
                    )}
                    <img
                      src={item.image || DEFAULT_PRODUCT_IMAGE}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex flex-col items-center gap-[clamp(0.5rem,3cqw,0.875rem)] pt-4">
                    <h4 className="w-full whitespace-normal break-words text-sm font-bold uppercase leading-snug text-brand-navy transition group-hover:text-brand-orange sm:text-base">
                      {item.name}
                    </h4>
                    {item.oemNumber && (
                      <div className="inline-flex w-full max-w-full flex-nowrap items-center justify-center gap-1.5 whitespace-nowrap font-mono text-xs text-gray-700">
                        <span className="font-sans font-bold text-gray-400">OEM:</span>
                        <span className="min-w-0 overflow-hidden text-ellipsis font-bold">
                          {item.oemNumber}
                        </span>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            navigator.clipboard?.writeText(item.oemNumber);
                            setCopiedRelatedId(item.id);
                            window.setTimeout(() => setCopiedRelatedId(null), 2000);
                          }}
                          className="shrink-0 text-gray-400 transition hover:text-brand-orange"
                          title="Copy OEM"
                        >
                          <i className={`fa-regular ${copiedRelatedId === item.id ? 'fa-circle-check text-emerald-600' : 'fa-copy'}`}></i>
                        </button>
                      </div>
                    )}
                    <div
                      className="flex max-w-full flex-nowrap items-center gap-2"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                      }}
                    >
                      {contactInfo?.whatsappUrl && <a
                        href={getRelatedWhatsAppLink(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-8 max-w-full flex-nowrap items-center justify-center gap-2 whitespace-nowrap rounded-full border border-brand-navy bg-gray-50 px-3 py-1.5 text-[10px] font-bold uppercase leading-tight tracking-wide text-brand-navy transition hover:border-brand-orange hover:bg-brand-orange hover:text-white"
                        title="Enquire on WhatsApp"
                        aria-label="Enquire on WhatsApp"
                      >
                        <i className="fa-brands fa-whatsapp text-sm"></i>
                        <span>WhatsApp</span>
                      </a>}
                      {contactInfo?.primaryTel && (
                        <a
                          href={contactInfo.primaryTel}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-navy bg-gray-50 text-xs text-brand-navy transition hover:border-brand-orange hover:bg-brand-orange hover:text-white"
                          title="Call Branch"
                          aria-label="Call Branch"
                        >
                          <i className="fa-solid fa-phone"></i>
                        </a>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
          </div>
          {scrollbar.hasOverflow && (
            <div
              ref={scrollbarTrackRef}
              role="scrollbar"
              aria-label="Scroll related spare parts"
              aria-controls="related-spares-scroll"
              aria-orientation="horizontal"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(scrollbar.position)}
              tabIndex={0}
              onClick={handleScrollbarClick}
              onKeyDown={(event) => {
                if (event.key === 'ArrowLeft') {
                  relatedScrollRef.current?.scrollBy({ left: -160, behavior: 'smooth' });
                } else if (event.key === 'ArrowRight') {
                  relatedScrollRef.current?.scrollBy({ left: 160, behavior: 'smooth' });
                }
              }}
              className="relative mt-2 h-2 cursor-pointer rounded-full bg-gray-200"
            >
              <span
                className="absolute left-0 top-0 h-full rounded-full bg-brand-orange transition-[width,transform] duration-150"
                style={{
                  width: `${scrollbar.thumbSize}%`,
                  transform: `translateX(${scrollbar.position * ((100 - scrollbar.thumbSize) / scrollbar.thumbSize)}%)`,
                }}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
