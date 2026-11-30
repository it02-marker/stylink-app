import { metric } from '@vercel/functions';
import { readFile } from 'node:fs/promises';

const API_BASE_URL = process.env.SITE_API_URL || 'https://stylink-api-n2gn.onrender.com/api';
const PAGE_DATA_PATHS = {
  common: {
    siteSettings: '/site-settings',
    brands: '/brands',
    branches: '/branches',
  },
  home: {
    featuredBrands: '/featured-brands',
    testimonials: '/testimonials',
  },
  catalog: {
    catalogItems: '/catalog',
    catalogFilters: '/catalog/filters',
  },
};

function createBrandLogosMap(brands, catalogItems) {
  const brandLogosMap = {};
  for (const brand of brands) {
    if (brand.code && brand.logoUrl) brandLogosMap[brand.code] = brand.logoUrl;
    if (brand.name && brand.logoUrl) brandLogosMap[brand.name] = brand.logoUrl;
  }
  for (const item of catalogItems) {
    if (item.brand && item.brandDetails?.logoUrl) {
      brandLogosMap[item.brand] = item.brandDetails.logoUrl;
    }
  }
  return brandLogosMap;
}

async function fetchPageData(urlPath) {
  const requestedData = urlPath === '/admin'
    ? {}
    : { ...PAGE_DATA_PATHS.common };
  const pageType = urlPath === '/'
    ? 'home'
    : urlPath === '/catalog' || urlPath.startsWith('/catalog/')
      ? 'catalog'
      : null;
  Object.assign(requestedData, pageType ? PAGE_DATA_PATHS[pageType] : {});
  const entries = Object.entries(requestedData);
  let siteSettingsUnavailable = false;
  const values = await Promise.all(
    entries.map(async ([key, path]) => {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        signal: AbortSignal.timeout(10_000),
      });
      if (key === 'siteSettings' && response.status === 404) {
        siteSettingsUnavailable = true;
        console.warn('Site settings endpoint returned 404; rendering without dynamic site settings.');
        return [key, {}];
      }
      if (!response.ok) {
        throw new Error(`SSR data request to ${path} failed with status ${response.status}`);
      }
      return [key, await response.json()];
    })
  );
  const data = Object.fromEntries(values);
  const catalogFilters = data.catalogFilters || {};
  const catalogItems = Array.isArray(data.catalogItems) ? data.catalogItems : [];
  const brands = Array.isArray(data.brands) ? data.brands : [];
  const siteSettings = data.siteSettings || {};

  return {
    siteSettingsUnavailable,
    ...data,
    contactInfo: siteSettings.contactInfo || {},
    socialLinks: Array.isArray(siteSettings.socialLinks) ? siteSettings.socialLinks : [],
    brands,
    branches: Array.isArray(data.branches) ? data.branches : [],
    catalogItems,
    catalogCategories: catalogFilters.categories || [],
    catalogBrands: catalogFilters.brands || [],
    brandLogosMap: createBrandLogosMap(brands, catalogItems),
    catalogLoading: false,
    catalogError: null,
    loading: false,
  };
}

function getMetadata(path, data) {
  const productId = path.startsWith('/catalog/') ? path.split('/').at(-1) : null;
  const product = productId && data.catalogItems.find((item) => item.id === productId);
  const metadataByPath = {
    '/': {
      title: 'Stylink Truck Parts | Heavy Duty Spares Zimbabwe',
      description: 'Wholesale and retail supplier of heavy-duty truck and auto parts in Zimbabwe. Specialising in Japanese trucks.',
    },
    '/about': {
      title: 'About Stylink | Truck Parts Zimbabwe',
      description: 'Learn about Stylink Truck Parts, our team, values, and commitment to keeping Zimbabwe’s transport industry moving.',
    },
    '/outlets': {
      title: 'Our Outlets | Stylink Truck Parts Zimbabwe',
      description: 'Find Stylink Truck Parts branches, operating hours, contact details, and nationwide dispatch support across Zimbabwe.',
    },
    '/catalog': {
      title: 'Truck Parts Catalog | Stylink Zimbabwe',
      description: 'Browse heavy-duty truck parts, brands, OEM numbers, and compatible parts available from Stylink Truck Parts.',
    },
  };
  const metadata = product
    ? {
        title: `${product.name} | Stylink Truck Parts`,
        description: product.description || `${product.name} truck part from Stylink Truck Parts in Zimbabwe.`,
      }
    : metadataByPath[path] || (path === '/admin'
      ? {
          title: 'Stylink Admin',
          description: 'Manage Stylink Truck Parts website content.',
        }
      : {
          title: 'Page Not Found | Stylink Truck Parts',
          description: 'The page you are looking for does not exist or has been moved.',
        });

  return {
    title: metadata.title,
    description: String(metadata.description || '').slice(0, 160),
  };
}

function getResponseStatus(path, data) {
  if (['/', '/about', '/outlets', '/catalog', '/admin'].includes(path)) return 200;
  if (/^\/catalog\/[^/]+$/.test(path)) {
    return data.catalogItems.some((item) => item.id === path.split('/').at(-1)) ? 200 : 404;
  }
  return 404;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

async function createHtml(path, data, host, location = path) {
  const template = await readFile(new URL('../dist/client/index.html', import.meta.url), 'utf8');
  const metadata = getMetadata(path, data);
  const origin = `https://${host}`;
  const headTags = [
    `<meta property="og:title" content="${escapeHtml(metadata.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(metadata.description)}" />`,
    '<meta property="og:type" content="website" />',
    `<link rel="canonical" href="${escapeHtml(`${origin}${path}`)}" />`,
  ].join('\n    ');
  const safeData = JSON.stringify(data).replace(/</g, '\\u003c');

  return template
    .replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(metadata.title)}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(metadata.description)}" />\n    ${headTags}`
    )
    .replace('<div id="root"></div>', '<div id="root"></div>')
    .replace('</body>', `<script>window.__SITE_DATA__=${safeData};</script>\n  </body>`);
}

function getRequestLocation(req) {
  const requestUrl = new URL(req.url, 'http://localhost');
  const rawPath = requestUrl.searchParams.get('path') || '';
  requestUrl.searchParams.delete('path');
  const pathname = `/${rawPath.replace(/^\/+/, '')}`.replace(/\/$/, '') || '/';

  return {
    pathname,
    location: `${pathname}${requestUrl.search}`,
  };
}

export default async function handler(req, res) {
  const startedAt = performance.now();
  const { pathname, location } = getRequestLocation(req);

  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      metric('site.ssr.requests', 1, { outcome: 'method_not_allowed' });
      return res.status(405).send('Method Not Allowed');
    }

    const dataStartedAt = performance.now();
    let data;
    try {
      const pageData = await fetchPageData(pathname);
      const { siteSettingsUnavailable, ...renderData } = pageData;
      data = renderData;
      metric('site.ssr.data_fetch', 1, {
        outcome: siteSettingsUnavailable ? 'partial' : 'success',
      });
    } catch (error) {
      metric('site.ssr.data_fetch', 1, { outcome: 'error' });
      throw error;
    } finally {
      metric('site.ssr.data_fetch.duration_ms', performance.now() - dataStartedAt);
    }

    const html = await createHtml(pathname, data, req.headers['x-forwarded-host'] || req.headers.host, location);
    const statusCode = getResponseStatus(pathname, data);
    metric('site.ssr.requests', 1, { outcome: statusCode === 404 ? 'not_found' : 'success' });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
    return res.status(statusCode).send(req.method === 'HEAD' ? undefined : html);
  } catch (error) {
    console.error('SSR request failed:', error);
    metric('site.ssr.requests', 1, { outcome: 'error' });
    return res.status(503).send('The site is temporarily unavailable. Please try again shortly.');
  } finally {
    metric('site.ssr.duration_ms', performance.now() - startedAt);
  }
}
