# Stylink Truck Parts - React Application

A modern, component-based React application for **Stylink Truck Parts (Private) Limited** — wholesale and retail supplier of heavy-duty truck and commercial auto parts in Zimbabwe.

Built with **React 18**, **Vite**, and **Tailwind CSS**.

---

## 🚀 Features

- **Component-Driven Architecture**: Modular, maintainable, and decoupled UI components.
- **Centralized Data Layer**: Content (navigation, brands, products, testimonials, branches, values) cleanly separated into `src/data/`.
- **Interactive Hero Carousel**: Horizontal slide slider with auto-rotation, dot indicators, and controls.
- **Infinite Logo Marquee**: Smooth, endless brand reel with pause-on-hover effect.
- **Responsive Mobile Navigation**: Clean sticky navigation bar with a responsive drawer menu.
- **Dynamic Footer & WhatsApp Widget**: Live copyright year, multi-branch addresses with direct calling, and a floating WhatsApp customer support widget.

---

## 📁 Project Structure

```text
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── components/
    │   ├── Header.jsx           # Sticky nav & mobile navigation drawer
    │   ├── Hero.jsx             # Auto-advancing full-screen horizontal hero slider
    │   ├── BrandsMarquee.jsx    # Infinite scrolling truck brand logos
    │   ├── About.jsx            # 60/40 Corporate overview & core values
    │   ├── ProductCard.jsx      # Reusable brand product card
    │   ├── Products.jsx         # Product catalog showcase grid
    │   ├── WhyUs.jsx            # Value proposition and key advantages
    │   ├── CtaBanner.jsx        # Stylized partner message section
    │   ├── Testimonials.jsx     # Customer proof & reviews with 5-star ratings
    │   ├── Footer.jsx           # Multi-branch directory, social links & legal
    │   └── WhatsAppButton.jsx   # Floating responsive WhatsApp CTA
    └── data/
        ├── navigation.js        # Static navbar links and logo
        ├── heroContent.js       # Static hero copy and carousel images
        └── siteContent.js       # Static About copy and benefits
```

---

## 🛠️ Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```

Open your browser at `http://localhost:3000` (or the port specified by Vite in your terminal).

### 3. Build for Production
```bash
npm run build
```

The browser assets and server-rendering bundle are output to `dist/client/` and `dist/server/`.

### 4. Preview the Production Build
```bash
npm run preview
```

## Admin product portal

Open `/admin` to sign in and manage all database data. Existing `/#/admin` links are redirected client-side. On first login, the configured `ADMIN_PASSWORD` environment variable is migrated into the database as a salted scrypt hash; after this initial setup, authentication uses the database credential and `ADMIN_PASSWORD` can be removed. Use the admin page's **Change admin password** form to update it; new passwords must be at least 12 characters. Password changes invalidate other active admin sessions. If `ADMIN_SESSION_SECRET` is omitted, the backend generates a temporary random secret for that process. Sessions signed with an auto-generated secret become invalid when the backend restarts, so configure a stable private secret for production. Admin sessions use an expiring, HttpOnly cookie, and admin changes require a same-origin request.

The admin portal's **Manage all database data** section can create and edit records in the database-backed collections: products, brands, categories, branches, testimonials, customer inquiries, and site contacts/social links. The singleton **Site contacts & social links** record controls the primary phone, WhatsApp URL, YouTube channel, and social links shown across the site. It is initialized in the database on first access if missing and cannot be deleted. About Us copy, benefits, hero headings, descriptions, breadcrumbs, background images, calls to action, carousel slides, and navbar details remain static frontend content in `src/data/`. About and Outlets read branch details from the backend; the Outlets message form submits inquiries to the backend.

To insert products from a JSON file, choose **Products**, start a **New record**, switch to **Advanced JSON**, and load a `.json` file. The file can contain one product object or an array of any size; products are uploaded sequentially in batches of 50 with progress shown. Products with an existing `slug`, including repeated slugs in the file, are updated with the latest imported values. Extra fields are ignored. Missing required text fields default to `N/A`, while missing brand/category references are saved as `null`. The importer maps `categorySlug` to an existing category and infers a brand only when exactly one existing brand matches the product name. If a batch fails, earlier batches remain saved; review the collection before retrying.

To remove database collections for content now maintained in the frontend, configure `MONGODB_URI` in `server/.env` and run `npm run cleanup:static-content`. This permanently drops the `slides`, `heroSections`, `features`, and `company` collections and their indexes.

## Deploy on Vercel

Import this repository in Vercel with the repository root as the project root. Vercel runs the Vite client and server-rendered builds; public routes are rendered with required dynamic backend data before the HTML is sent to visitors and search engines. Set `SITE_URL` to the canonical production origin (for example, `https://www.example.com`) and `SITE_API_URL` only if the API base URL differs from `https://stylink-api-n2gn.onrender.com/api`; update the `/api` rewrite destination in `vercel.json` to match.

The server-rendered pages provide per-page canonical, Open Graph, and Twitter metadata, JSON-LD for the business, breadcrumbs, and catalog products, and `noindex` directives for admin and missing pages. `/robots.txt` links to a generated `/sitemap.xml` containing public pages and catalog product URLs. Products without an image use the bundled gear-and-pistons placeholder.

Connect the repository to Vercel and assign the production domain there. GitHub Actions now verifies the SSR build instead of publishing a static GitHub Pages deployment, since GitHub Pages cannot run the server renderer. Server-rendered HTML is edge-cached briefly; data changes may take up to 30 seconds to appear on cached pages.

# stylink-website
