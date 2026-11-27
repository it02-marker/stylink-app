import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductModal from './ProductModal';

import { useSiteData } from '../context/SiteDataContext';

const DESKTOP_ITEMS_PER_PAGE = 12;
const MOBILE_ITEMS_PER_PAGE = 8;
const MOBILE_BREAKPOINT = '(max-width: 639px)';

const normalizeFilterValue = (value) => String(value ?? '').trim().toLowerCase();

const getItemBrandValues = (item) => {
  const details = item.brandDetails;
  return [
    item.brand,
    item.brandCode,
    typeof details === 'string' ? details : details?.code,
    typeof details === 'string' ? details : details?.name,
  ]
    .map(normalizeFilterValue)
    .filter(Boolean);
};

const getItemCategoryValues = (item) => {
  const details = item.categoryDetails;
  return [
    item.category,
    item.categorySlug,
    typeof details === 'string' ? details : details?.slug,
    typeof details === 'string' ? details : details?.label,
  ]
    .map(normalizeFilterValue)
    .filter(Boolean);
};

export default function CatalogContent({ searchQuery = '', setSearchQuery }) {
  const {
    brands,
    catalogCategories,
    catalogBrands,
    catalogItems,
    catalogLoading,
    catalogError,
    brandLogosMap,
    contactInfo,
  } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedBrands = searchParams.getAll('brand');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(MOBILE_BREAKPOINT).matches
      ? MOBILE_ITEMS_PER_PAGE
      : DESKTOP_ITEMS_PER_PAGE
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const copyTimeoutRef = useRef(null);

  const filterableCategories = useMemo(
    () => catalogCategories.filter((c) => c.id !== 'all'),
    [catalogCategories]
  );

  const filterableBrands = useMemo(() => {
    const filterBrands = catalogBrands.filter((brand) => brand !== 'All Brands');
    return [...new Set(filterBrands)].sort();
  }, [catalogBrands]);

  const getBrandName = (brandCode) =>
    brands.find((brand) =>
      [brand.code, brand.name]
        .map(normalizeFilterValue)
        .includes(normalizeFilterValue(brandCode))
    )?.name
    || catalogItems.find((item) =>
      getItemBrandValues(item).includes(normalizeFilterValue(brandCode))
    )?.brandDetails?.name
    || brandCode;

  const { brandCounts, categoryCounts } = useMemo(() => {
    const bCounts = {};
    const cCounts = {};

    filterableBrands.forEach((brand) => (bCounts[normalizeFilterValue(brand)] = 0));
    filterableCategories.forEach((category) => (cCounts[normalizeFilterValue(category.id)] = 0));

    catalogItems.forEach((item) => {
      const brandValues = new Set(getItemBrandValues(item));
      const categoryValues = new Set(getItemCategoryValues(item));
      filterableBrands.forEach((brand) => {
        if (brandValues.has(normalizeFilterValue(brand))) bCounts[normalizeFilterValue(brand)] += 1;
      });
      filterableCategories.forEach((category) => {
        if (categoryValues.has(normalizeFilterValue(category.id))) {
          cCounts[normalizeFilterValue(category.id)] += 1;
        }
      });
    });

    return { brandCounts: bCounts, categoryCounts: cCounts };
  }, [catalogItems, filterableBrands, filterableCategories]);

  useEffect(() => {
    document.body.style.overflow = isMobileFiltersOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileFiltersOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsMobileFiltersOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const mobileQuery = window.matchMedia(MOBILE_BREAKPOINT);
    const updateItemsPerPage = (event) => {
      setItemsPerPage(
        event.matches ? MOBILE_ITEMS_PER_PAGE : DESKTOP_ITEMS_PER_PAGE
      );
      setCurrentPage(1);
    };

    mobileQuery.addEventListener('change', updateItemsPerPage);
    return () => mobileQuery.removeEventListener('change', updateItemsPerPage);
  }, []);

  const handleBrandToggle = (brand) => {
    const nextParams = new URLSearchParams(searchParams);
    const currentBrands = nextParams.getAll('brand');
    nextParams.delete('brand');
    const normalizedBrand = normalizeFilterValue(brand);
    const isSelected = currentBrands.some(
      (currentBrand) => normalizeFilterValue(currentBrand) === normalizedBrand
    );
    const nextBrands = isSelected
      ? currentBrands.filter((currentBrand) => normalizeFilterValue(currentBrand) !== normalizedBrand)
      : [...currentBrands, brand];
    nextBrands.forEach((currentBrand) => nextParams.append('brand', currentBrand));
    setSearchParams(nextParams, { replace: true });
  };

  const handleCategoryToggle = (catId) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const handleClearAll = () => {
    setSelectedCategories([]);
    setInStockOnly(false);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('brand');
    nextParams.delete('search');
    setSearchParams(nextParams, { replace: true });
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchParams, selectedCategories, inStockOnly, searchQuery]);

  const filteredItems = useMemo(() => {
    const q = normalizeFilterValue(searchQuery);

    return catalogItems.filter((item) => {
      if (
        selectedBrands.length > 0 &&
        !selectedBrands.some((brand) => getItemBrandValues(item).includes(normalizeFilterValue(brand)))
      ) return false;
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.some((category) => getItemCategoryValues(item).includes(normalizeFilterValue(category)))
      ) return false;

      if (inStockOnly) {
        const isAvailable = item.availability && item.availability.toLowerCase().includes('in stock');
        if (!isAvailable) return false;
      }

      if (q) {
        const searchableValues = [
          item.name,
          ...getItemBrandValues(item),
          ...getItemCategoryValues(item),
          item.oemNumber,
          ...(Array.isArray(item.oemNumbers) ? item.oemNumbers : []),
          item.compatibility,
          item.description,
        ];
        return searchableValues.some((value) => normalizeFilterValue(value).includes(q));
      }

      return true;
    });
  }, [catalogItems, selectedBrands, selectedCategories, inStockOnly, searchQuery]);

  const pageCount = Math.ceil(filteredItems.length / itemsPerPage);
  const visiblePage = Math.min(currentPage, Math.max(pageCount, 1));
  const pageItems = filteredItems.slice(
    (visiblePage - 1) * itemsPerPage,
    visiblePage * itemsPerPage
  );
  const firstVisibleItem = filteredItems.length === 0 ? 0 : (visiblePage - 1) * itemsPerPage + 1;
  const lastVisibleItem = Math.min(visiblePage * itemsPerPage, filteredItems.length);

  const activeFiltersCount =
    selectedBrands.length +
    selectedCategories.length +
    (inStockOnly ? 1 : 0) +
    (searchQuery ? 1 : 0);
  const activeNonBrandFiltersCount =
    selectedCategories.length +
    (inStockOnly ? 1 : 0) +
    (searchQuery ? 1 : 0);

  const handleCopyOem = (id, oem) => {
    if (!oem) return;
    navigator.clipboard?.writeText(oem);
    setCopiedId(id);
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    copyTimeoutRef.current = setTimeout(() => setCopiedId(null), 2000);
  };

  const getWhatsAppLink = (item) => {
    const message = encodeURIComponent(
      `Hello, I would like to check availability and price for: ${item.name} (${item.brand}, OEM: ${item.oemNumber}).`
    );
    const baseUrl = contactInfo?.whatsappUrl || 'https://wa.me/';
    return baseUrl.includes('?') ? `${baseUrl}&text=${message}` : `${baseUrl}?text=${message}`;
  };

  const renderSidebarFilters = () => (
    <div className="space-y-6 text-xs">
      <div className="flex items-center justify-between pb-3 border-b border-gray-300">
        <div className="flex items-center gap-2">
          <i className="fa-solid fa-sliders text-brand-orange text-[11px]" aria-hidden="true"></i>
          <h3 className="font-bold text-brand-navy uppercase text-xs tracking-wider">
            Filters
          </h3>
          {activeFiltersCount > 0 && (
            <span className="w-4 h-4 bg-brand-orange text-white text-[9px] font-bold rounded-none flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </div>
        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="text-[10px] font-bold text-gray-500 hover:text-brand-orange uppercase transition"
          >
            Reset
          </button>
        )}
      </div>

      {filterableBrands.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-bold text-brand-navy text-[10px] uppercase tracking-wider flex items-center justify-between">
            <span>Truck Brand</span>
            <span className="text-[9px] text-gray-400 font-normal">
              {selectedBrands.length ? `${selectedBrands.length}` : 'All'}
            </span>
          </h4>
          <div className="space-y-1.5">
            {filterableBrands.map((brand) => {
              const isChecked = selectedBrands.some(
                (selectedBrand) => normalizeFilterValue(selectedBrand) === normalizeFilterValue(brand)
              );
              const logo = brandLogosMap[brand];
              return (
                <label
                  key={brand}
                  className={`flex items-center justify-between group cursor-pointer select-none py-1.5 px-2 border transition ${
                    isChecked
                      ? 'bg-orange-50/60 border-brand-orange text-brand-navy font-bold'
                      : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleBrandToggle(brand)}
                      className="w-3.5 h-3.5 rounded-none border-gray-400 text-brand-orange accent-brand-orange cursor-pointer shrink-0"
                    />
                    {logo && (
                      <div className="w-5 h-4 flex items-center justify-center shrink-0">
                        <img src={logo} alt="" className="max-h-full max-w-full object-contain" />
                      </div>
                    )}
                    <span className="text-xs truncate">{getBrandName(brand)}</span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-normal shrink-0 ml-1">
                    {brandCounts[normalizeFilterValue(brand)] || 0}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {filterableCategories.length > 0 && (
        <div className="pt-4 border-t border-gray-200 space-y-2">
          <h4 className="font-bold text-brand-navy text-[10px] uppercase tracking-wider flex items-center justify-between">
            <span>Part Category</span>
            <span className="text-[9px] text-gray-400 font-normal">
              {selectedCategories.length ? `${selectedCategories.length}` : 'All'}
            </span>
          </h4>
          <div className="space-y-1.5">
            {filterableCategories.map((cat) => {
              const isChecked = selectedCategories.some(
                (selectedCategory) => normalizeFilterValue(selectedCategory) === normalizeFilterValue(cat.id)
              );
              return (
                <label
                  key={cat.id}
                  className="flex items-center justify-between group cursor-pointer select-none py-1 px-1.5 rounded-none hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleCategoryToggle(cat.id)}
                      className="w-3.5 h-3.5 rounded-none border-gray-400 text-brand-orange accent-brand-orange cursor-pointer"
                    />
                    <span
                      className={`text-xs ${isChecked ? 'font-bold text-brand-navy' : 'text-gray-700'
                        }`}
                    >
                      {cat.label}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-400">
                    {categoryCounts[normalizeFilterValue(cat.id)] || 0}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      <div className="pt-4 border-t border-gray-200">
        <label className="flex items-center justify-between cursor-pointer select-none py-1 px-1.5 rounded-none hover:bg-gray-100 transition">
          <div className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-3.5 h-3.5 rounded-none border-gray-400 text-brand-orange accent-brand-orange cursor-pointer"
            />
            <span className={`text-xs ${inStockOnly ? 'font-bold text-brand-navy' : 'text-gray-700'}`}>
              In Stock Only
            </span>
          </div>
          <span className="w-2 h-2 rounded-none bg-emerald-600"></span>
        </label>
      </div>
    </div>
  );

  return (
    <section id="catalog-grid" className="py-8 bg-gray-100">
      <div className="site-container">
        <div className="lg:hidden mb-4 flex items-center justify-between bg-white p-3 rounded-none border border-gray-300">
          <div>
            <h2 className="text-sm font-bold text-brand-navy uppercase">Catalog</h2>
            <p className="text-[10px] text-gray-500">{filteredItems.length} items</p>
          </div>
          <button
            type="button"
            onClick={() => setIsMobileFiltersOpen(true)}
            className="px-3 py-1.5 bg-brand-navy text-white text-[10px] font-bold uppercase rounded-none flex items-center gap-2"
          >
            <i className="fa-solid fa-sliders"></i>
            <span>Filter</span>
            {activeFiltersCount > 0 && (
              <span className="w-4 h-4 bg-brand-orange text-white rounded-none flex items-center justify-center text-[9px]">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex flex-nowrap lg:flex-wrap items-center gap-2 mb-5 pb-4 border-b border-gray-300 overflow-x-auto lg:overflow-visible">
          <span className="shrink-0 text-[11px] font-bold text-gray-500 uppercase tracking-wider mr-1">
            Filter by Brand:
          </span>
          <button
            type="button"
            onClick={() => {
              const nextParams = new URLSearchParams(searchParams);
              nextParams.delete('brand');
              setSearchParams(nextParams, { replace: true });
            }}
            className={`shrink-0 px-3 py-1.5 text-xs font-bold uppercase transition border ${
              selectedBrands.length === 0
                ? 'bg-brand-navy text-white border-brand-navy'
                : 'bg-white text-gray-700 border-gray-300 hover:border-brand-orange'
            }`}
          >
            All Brands
          </button>
          {filterableBrands.map((brand) => {
            const isSelected = selectedBrands.some(
              (selectedBrand) => normalizeFilterValue(selectedBrand) === normalizeFilterValue(brand)
            );
            const logo = brandLogosMap[brand];
            return (
              <button
                key={brand}
                type="button"
                onClick={() => handleBrandToggle(brand)}
                className={`flex shrink-0 items-center gap-2 px-3 py-1.5 text-xs font-bold uppercase transition border ${
                  isSelected
                    ? 'bg-brand-orange text-white border-brand-orange shadow-sm'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-brand-orange hover:bg-gray-50'
                }`}
              >
                {logo && (
                  <span className="w-5 h-4 flex items-center justify-center bg-white/90 p-0.5 rounded-none">
                    <img src={logo} alt="" className="max-h-full max-w-full object-contain" />
                  </span>
                )}
                <span>{getBrandName(brand)}</span>
                <span className={`text-[10px] ml-0.5 ${isSelected ? 'text-white/80' : 'text-gray-400'}`}>
                  ({brandCounts[normalizeFilterValue(brand)] || 0})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <aside className="hidden lg:block w-56 xl:w-60 flex-shrink-0 bg-white p-4 rounded-none border border-gray-300 sticky top-20">
            {renderSidebarFilters()}
          </aside>

          {isMobileFiltersOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
              <div
                className="fixed inset-0 bg-black/60 transition-opacity"
                onClick={() => setIsMobileFiltersOpen(false)}
              />
              <div className="relative ml-auto w-[min(90vw,24rem)] h-dvh bg-white p-4 shadow-none border-l border-gray-300 flex flex-col z-10">
                <div className="flex-1 overflow-y-auto">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-300">
                    <h3 className="font-bold text-brand-navy uppercase text-xs">
                      Filters
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsMobileFiltersOpen(false)}
                      className="text-gray-500 hover:text-black p-1"
                      aria-label="Close filters"
                    >
                      <i className="fa-solid fa-xmark text-sm" aria-hidden="true"></i>
                    </button>
                  </div>
                  {renderSidebarFilters()}
                </div>

                <div className="pt-4 mt-4 border-t border-gray-300 bg-white">
                  <button
                    type="button"
                    onClick={() => setIsMobileFiltersOpen(false)}
                    className="w-full py-2.5 bg-brand-orange text-white font-bold text-xs uppercase rounded-none hover:bg-orange-700 transition"
                  >
                    View {filteredItems.length} Results
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-4">
            <div className="bg-white p-3.5 rounded-none border border-gray-300 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-grow max-w-sm">
                  <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
                    placeholder="Search part, brand, category, OEM..."
                    className="w-full pl-8 pr-7 py-2 bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-brand-orange font-medium"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery && setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                    >
                      <i className="fa-solid fa-circle-xmark"></i>
                    </button>
                  )}
                </div>

                <div className="text-[11px] font-bold uppercase text-gray-500 whitespace-nowrap">
                  Showing <span className="text-brand-navy">{firstVisibleItem}-{lastVisibleItem}</span> of {filteredItems.length}
                </div>
              </div>

              {activeNonBrandFiltersCount > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-gray-200">
                  <span className="text-[10px] font-bold text-gray-400 uppercase mr-1">Active:</span>

                  {selectedCategories.map((catId) => {
                    const catObj = filterableCategories.find((c) => c.id === catId);
                    return (
                      <span key={catId} className="inline-flex items-center gap-1.5 px-2 py-1 bg-brand-orange text-white text-[10px] font-medium rounded-none">
                        <span>{catObj ? catObj.label : catId}</span>
                        <button type="button" onClick={() => handleCategoryToggle(catId)} className="hover:text-black text-[9px]">
                          <i className="fa-solid fa-xmark"></i>
                        </button>
                      </span>
                    );
                  })}

                  {inStockOnly && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-emerald-600 text-white text-[10px] font-medium rounded-none">
                      <span>In Stock</span>
                      <button type="button" onClick={() => setInStockOnly(false)} className="hover:text-black text-[9px]">
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </span>
                  )}

                  {searchQuery && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-gray-200 text-gray-800 text-[10px] font-medium rounded-none">
                      <span>&quot;{searchQuery}&quot;</span>
                      <button type="button" onClick={() => setSearchQuery && setSearchQuery('')} className="hover:text-red-500 text-[9px]">
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </span>
                  )}

                  <button type="button" onClick={handleClearAll} className="text-[10px] text-brand-orange font-bold uppercase hover:underline ml-1">
                    Clear All
                  </button>
                </div>
              )}
            </div>

            {catalogLoading ? (
              <p className="border border-gray-300 bg-white p-8 text-center text-sm text-gray-600" role="status">
                Loading parts and suggestions...
              </p>
            ) : catalogError ? (
              <p className="border border-red-200 bg-white p-8 text-center text-sm text-red-700" role="alert">
                Could not load catalog suggestions: {catalogError}
              </p>
            ) : filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 justify-center gap-4 lg:justify-start">
                {pageItems.map((item) => (
                  <Link
                    key={item.id}
                    to={`/catalog/${item.id}`}
                    className="group flex min-w-[9rem] w-full max-w-[22rem] cursor-pointer flex-col rounded-2xl border border-gray-200 bg-white p-3 text-center shadow-sm transition-shadow duration-200 @container hover:shadow-lg"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl">
                      {item.brand && (
                        <div className="absolute left-2 top-2 z-10 flex h-[clamp(1.5rem,10cqw,2rem)] max-w-[clamp(4rem,32cqw,6.5rem)] items-center justify-center rounded bg-white/90 p-1">
                          {brandLogosMap[item.brand] ? (
                            <img src={brandLogosMap[item.brand]} alt="" className="max-h-full max-w-full object-contain" />
                          ) : (
                            <span
                              className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-black uppercase tracking-wider text-brand-orange"
                              style={{ fontSize: `clamp(0.125rem, ${Math.min(3, 100 / item.brand.length)}cqw, 0.625rem)` }}
                            >
                              {item.brand}
                            </span>
                          )}
                        </div>
                      )}
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-contain"
                        />
                      )}
                    </div>
                    <div className="flex flex-col items-center gap-[clamp(0.5rem,3cqw,0.875rem)] pt-4">
                      <h3
                        className="w-full whitespace-normal break-words text-sm font-bold uppercase leading-snug text-brand-navy transition group-hover:text-brand-orange sm:text-base"
                      >
                        {item.name}
                      </h3>
                      {item.oemNumber && (
                        <div className="inline-flex w-full max-w-full flex-nowrap items-center justify-center gap-1.5 whitespace-nowrap font-mono text-xs text-gray-700">
                          <span className="font-sans font-bold text-gray-400">OEM:</span>
                          <span
                            className="min-w-0 overflow-hidden text-ellipsis font-bold"
                          >
                            {item.oemNumber}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleCopyOem(item.id, item.oemNumber);
                            }}
                            className="text-gray-400 transition hover:text-brand-orange"
                            title="Copy OEM"
                          >
                            <i className={`fa-regular ${copiedId === item.id ? 'fa-circle-check text-emerald-600' : 'fa-copy'}`}></i>
                          </button>
                        </div>
                      )}
                      <div
                        className="flex max-w-full flex-nowrap items-center gap-2"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                      >
                        <a
                          href={getWhatsAppLink(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-8 max-w-full flex-nowrap items-center justify-center gap-2 whitespace-nowrap rounded-full border border-brand-navy bg-gray-50 px-3 py-1.5 text-[10px] font-bold uppercase leading-tight tracking-wide text-brand-navy transition hover:border-brand-orange hover:bg-brand-orange hover:text-white"
                          title="Enquire on WhatsApp"
                          aria-label="Enquire on WhatsApp"
                        >
                          <i className="fa-brands fa-whatsapp text-sm"></i>
                          <span>WhatsApp</span>
                        </a>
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
            ) : (
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 justify-center gap-4 lg:justify-start">
                <div className="flex aspect-[4/5] min-w-[9rem] w-full max-w-[22rem] flex-col items-center justify-center space-y-3 border border-gray-300 bg-white p-8 text-center">
                  <div className="flex h-10 w-10 items-center justify-center bg-orange-100 text-lg text-brand-orange">
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </div>
                  <h3 className="text-sm font-bold text-brand-navy uppercase">No Matching Parts Found</h3>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-[10px] font-bold uppercase rounded-none transition"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            )}
            {pageCount > 1 && (
              <nav className="flex items-center justify-center gap-3 pt-2" aria-label="Catalog pagination">
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={visiblePage === 1}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-brand-navy transition hover:border-brand-orange disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <i className="fa-solid fa-chevron-left" aria-hidden="true"></i>
                </button>
                <span className="text-xs font-semibold text-gray-600" aria-live="polite">
                  Page {visiblePage} of {pageCount}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
                  disabled={visiblePage === pageCount}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-brand-navy transition hover:border-brand-orange disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
                </button>
              </nav>
            )}
          </div>
        </div>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductModal
          item={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          contactInfo={contactInfo}
          onCopyOem={handleCopyOem}
          copiedId={copiedId}
        />
      )}
    </section>
  );
}