import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { brandLogos, contactInfo, socialLinks } from '../data/siteContent';

const SiteDataContext = createContext(null);
const REFRESH_INTERVAL_MS = 15_000;

async function fetchJson(path, signal) {
  const response = await fetch(path, { cache: 'no-store', signal });
  if (!response.ok) {
    throw new Error(`Request to ${path} failed with status ${response.status}`);
  }
  return response.json();
}

function createBrandLogosMap(brands, catalogItems) {
  const brandLogosMap = {};
  for (const brand of brands) {
    if (brand.code && brand.logoUrl) brandLogosMap[brand.code] = brand.logoUrl;
  }
  for (const item of catalogItems) {
    if (item.brand && item.brandDetails?.logoUrl) {
      brandLogosMap[item.brand] = item.brandDetails.logoUrl;
    }
  }
  return brandLogosMap;
}

const STATIC_BRAND_LOGOS_MAP = createBrandLogosMap(brandLogos, []);

const EMPTY_SITE_DATA = {
  brands: brandLogos,
  featuredBrands: [],
  branches: [],
  testimonials: [],
  contactInfo,
  socialLinks,
  catalogItems: [],
  catalogCategories: [],
  catalogBrands: [],
  catalogLoading: false,
  catalogError: null,
  brandLogosMap: STATIC_BRAND_LOGOS_MAP,
  loading: false,
};

export function SiteDataProvider({ children, initialData }) {
  const { pathname } = useLocation();
  const [data, setData] = useState(() => ({
    ...EMPTY_SITE_DATA,
    ...initialData,
  }));

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let refreshTimer;
    const isHomePage = pathname === '/';
    const isCatalogPage = pathname === '/catalog' || pathname.startsWith('/catalog/');

    async function loadSiteData() {
      const sitePaths = {
        brands: '/api/brands',
        branches: '/api/branches',
        ...(isHomePage
          ? {
              featuredBrands: '/api/featured-brands',
              testimonials: '/api/testimonials',
            }
          : {}),
      };
      const siteRequest = Promise.all(
        Object.entries(sitePaths).map(async ([key, path]) => [
          key,
          await fetchJson(path, controller.signal),
        ])
      );
      const siteTask = siteRequest
        .then((entries) => {
          if (!active) return;
          const siteData = Object.fromEntries(entries);
          setData((previous) => ({
            ...previous,
            ...siteData,
            brands: Array.isArray(siteData.brands)
              ? siteData.brands
              : previous.brands,
            featuredBrands: Array.isArray(siteData.featuredBrands)
              ? siteData.featuredBrands
              : previous.featuredBrands,
            testimonials: Array.isArray(siteData.testimonials)
              ? siteData.testimonials
              : previous.testimonials,
          }));
        })
        .catch((error) => {
          if (!active || error.name === 'AbortError') return;
          console.error('Failed to load site data:', error);
        });

      const catalogTask = isCatalogPage
        ? Promise.all([
            fetchJson('/api/catalog', controller.signal),
            fetchJson('/api/catalog/filters', controller.signal),
          ])
            .then(([catalogItems, filters]) => {
              if (!active) return;
              const safeCatalog = Array.isArray(catalogItems) ? catalogItems : [];
              setData((previous) => ({
                ...previous,
                catalogItems: safeCatalog,
                catalogCategories: filters?.categories || [],
                catalogBrands: filters?.brands || [],
                catalogLoading: false,
                catalogError: null,
                brandLogosMap: createBrandLogosMap(brandLogos, safeCatalog),
              }));
            })
            .catch((error) => {
              if (!active || error.name === 'AbortError') return;
              console.error('Failed to load catalog data:', error);
              setData((previous) => ({
                ...previous,
                catalogLoading: false,
                catalogError: error.message || 'Catalog data could not be loaded.',
              }));
            })
        : Promise.resolve();

      await Promise.all([catalogTask, siteTask]);
      if (!active) return;
      setData((previous) => ({ ...previous, loading: false }));
      refreshTimer = setTimeout(loadSiteData, REFRESH_INTERVAL_MS);
    }

    loadSiteData();

    return () => {
      active = false;
      clearTimeout(refreshTimer);
      controller.abort();
    };
  }, [pathname]);

  return (
    <SiteDataContext.Provider value={data}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used inside SiteDataProvider');
  return ctx;
}
