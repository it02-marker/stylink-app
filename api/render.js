import { metric } from '@vercel/functions';
import { readFile } from 'node:fs/promises';

const API_BASE_URL = process.env.SITE_API_URL || 'https://stylink-api-n2gn.onrender.com/api';
const SITE_NAME = 'Stylink Truck Parts';
const SOCIAL_IMAGE_PATH = '/images/willovale/stylink-exterior.png';
const INDEXABLE_PATHS = ['/', '/catalog', '/about', '/outlets'];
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

function getSiteOrigin(host) {
  const configuredUrl = process.env.SITE_URL;
  const url = new URL(configuredUrl || `https://${host}`);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('SITE_URL must be a valid public HTTP or HTTPS URL');
  }
  return url.origin;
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
        description: product.description && product.description !== 'N/A'
          ? product.description
          : `${product.name} heavy-duty truck spare available from Stylink Truck Parts in Zimbabwe.`,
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
    product,
    noIndex: path === '/admin' || !metadataByPath[path] && !product,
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

function escapeXml(value) {
  return String(value).replace(/[<>&"']/g, (character) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    '"': '&quot;',
    "'": '&apos;',
  })[character]);
}

function buildStructuredData(path, data, origin, metadata) {
  const graph = [];
  const business = {
    '@type': 'AutoPartsStore',
    '@id': `${origin}/#business`,
    name: SITE_NAME,
    url: `${origin}/`,
    logo: `${origin}/favicon.png`,
    image: `${origin}${SOCIAL_IMAGE_PATH}`,
    description: 'Wholesale and retail supplier of heavy-duty truck and commercial auto parts in Zimbabwe.',
    areaServed: { '@type': 'Country', name: 'Zimbabwe' },
    priceRange: '$$',
    sameAs: (data.socialLinks || []).map((link) => link.href).filter(Boolean),
  };
  const phone = data.contactInfo?.primaryPhone;
  if (phone) business.telephone = phone;
  const headquarters = (data.branches || []).find((branch) => /headquarters|head office/i.test(branch.name || ''))
    || (data.branches || [])[0];
  if (headquarters?.address) {
    const address = headquarters.address;
    business.address = {
      '@type': 'PostalAddress',
      streetAddress: [address.street, address.suburb].filter(Boolean).join(', '),
      addressLocality: address.city || 'Harare',
      addressCountry: 'ZW',
    };
  }
  graph.push(business);

  graph.push({
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: `${origin}/`,
    name: SITE_NAME,
    publisher: { '@id': `${origin}/#business` },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/catalog?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  });

  if (metadata.product) {
    const product = metadata.product;
    const productData = {
      '@type': 'Product',
      name: product.name,
      description: metadata.description,
      sku: product.id,
      url: `${origin}/catalog/${encodeURIComponent(product.id)}`,
    };
    if (product.oemNumber) productData.mpn = product.oemNumber;
    if (product.brandDetails?.name) {
      productData.brand = { '@type': 'Brand', name: product.brandDetails.name };
    }
    if (product.image) {
      productData.image = new URL(product.image, `${origin}/`).href;
    }
    if (product.categoryDetails?.label || product.category) {
      productData.category = product.categoryDetails?.label || product.category;
    }
    graph.push(productData);
  }

  const breadcrumbItems = path === '/'
    ? []
    : [
        { name: 'Home', path: '/' },
        ...(path.startsWith('/catalog/')
          ? [
              { name: 'Catalog', path: '/catalog' },
              { name: metadata.product?.name || 'Product', path },
            ]
          : [{
              name: path === '/catalog' ? 'Catalog' : path === '/about' ? 'About Us' : 'Outlets',
              path,
            }]),
      ];
  if (breadcrumbItems.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: `${origin}${item.path}`,
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

async function sendRobots(res, origin) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.status(200).send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${origin}/sitemap.xml\n`);
}

async function sendSitemap(res, origin) {
  const response = await fetch(`${API_BASE_URL}/catalog`, {
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Sitemap catalog request failed with status ${response.status}`);
  const products = await response.json();
  const urls = [
    ...INDEXABLE_PATHS.map((path) => `${origin}${path}`),
    ...(Array.isArray(products) ? products : [])
      .filter((product) => product.id)
      .slice(0, 50_000 - INDEXABLE_PATHS.length)
      .map((product) => `${origin}/catalog/${encodeURIComponent(product.id)}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`).join('\n')}\n</urlset>`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
  return res.status(200).send(xml);
}

async function createHtml(path, data, host, location = path) {
  const template = await readFile(new URL('../dist/client/index.html', import.meta.url), 'utf8');
  const metadata = getMetadata(path, data);
  const origin = getSiteOrigin(host);
  const canonicalUrl = `${origin}${path}`;
  const socialImage = `${origin}${SOCIAL_IMAGE_PATH}`;
  const structuredData = JSON.stringify(buildStructuredData(path, data, origin, metadata)).replace(/</g, '\\u003c');
  const headTags = [
    `<meta name="robots" content="${metadata.noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="en_ZW" />`,
    `<meta property="og:title" content="${escapeHtml(metadata.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(metadata.description)}" />`,
    `<meta property="og:type" content="${metadata.product ? 'product' : 'website'}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(metadata.product?.image ? new URL(metadata.product.image, `${origin}/`).href : socialImage)}" />`,
    '<meta property="og:image:alt" content="Stylink Truck Parts heavy-duty truck spares in Zimbabwe" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(metadata.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(metadata.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(metadata.product?.image ? new URL(metadata.product.image, `${origin}/`).href : socialImage)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<script type="application/ld+json">${structuredData}</script>`,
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

    const origin = getSiteOrigin(req.headers['x-forwarded-host'] || req.headers.host);
    if (pathname === '/robots.txt') return sendRobots(res, origin);
    if (pathname === '/sitemap.xml') return sendSitemap(res, origin);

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
