import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const CACHE_DATA_FILE = path.join(ROOT_DIR, "node_modules", ".cache", "prerender-data.mjs");
const CACHE_SEO_FILE = path.join(ROOT_DIR, "node_modules", ".cache", "prerender-seo.mjs");
const BASE_URL = "https://www.fabmacs.com";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function bundleAndImport(entryFile, outFile) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  await build({
    entryPoints: [entryFile],
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: outFile,
    logLevel: "silent",
  });
  try {
    return await import(`${pathToFileURL(outFile).href}?t=${Date.now()}`);
  } finally {
    fs.rmSync(outFile, { force: true });
  }
}

function renderLayout({ title, bodyHtml, company }) {
  return `
<div data-prerendered="true">
  <header>
    <nav aria-label="Main navigation">
      <a href="/">${escapeHtml(company.name)}</a>
      <a href="/products">Products</a>
      <a href="/industries">Industries</a>
      <a href="/oem">OEM</a>
      <a href="/about">About</a>
      <a href="/blog">Blog</a>
      <a href="/contact">Contact</a>
    </nav>
  </header>
  <main>
    <h1>${escapeHtml(title)}</h1>
    ${bodyHtml}
  </main>
  <footer>
    <p><strong>${escapeHtml(company.name)}</strong> — Industrial Conveying, Mixing &amp; Packaging Equipment Manufacturer</p>
    <p>Address: ${escapeHtml(company.address)}</p>
    <p>Email: ${escapeHtml(company.email)}</p>
  </footer>
</div>`.trim();
}

function injectPageMeta(templateHtml, { title, description, canonical, bodyHtml, jsonLd }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeCanonical = escapeHtml(canonical);

  let html = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${safeCanonical}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`,
    );

  const prerenderStyle = `  <style>
    #root:has([data-prerendered="true"]) {
      min-height: 100vh;
      background: linear-gradient(135deg, #0D1B2A 0%, #0F3D8F 100%);
    }
    [data-prerendered="true"] {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
  </style>`;

  const schemaTag = jsonLd
    ? `\n  <script type="application/ld+json" data-seo-id="prerendered-schema">${JSON.stringify(jsonLd).replace(/<\//g, "<\\/")}</script>`
    : "";

  if (/<link\s+rel="canonical"/i.test(html)) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${safeCanonical}" />${schemaTag}\n${prerenderStyle}`,
    );
  } else {
    html = html.replace(
      /<\/head>/i,
      `  <link rel="canonical" href="${safeCanonical}" />${schemaTag}\n${prerenderStyle}\n  </head>`,
    );
  }

  return html.replace(/<div id="root"><\/div>/i, `<div id="root">${bodyHtml}</div>`);
}

function writeRoute(routePath, html) {
  const clean = routePath.replace(/^\/+|\/+$/g, "");
  const outFile = clean ? path.join(DIST_DIR, clean, "index.html") : path.join(DIST_DIR, "index.html");
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html, "utf8");
}

function generateSitemap(routes) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = routes
    .map((r) => {
      const loc = r.path === "/" ? `${BASE_URL}/` : `${BASE_URL}${r.path}`;
      const changefreq = r.changefreq || "monthly";
      const priority = r.priority || "0.8";
      return `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST_DIR, "sitemap.xml"), xml, "utf8");
  fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), xml, "utf8");
}

async function main() {
  const indexHtmlPath = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error("dist/index.html not found. Run vite build first.");
  }

  const templateHtml = fs.readFileSync(indexHtmlPath, "utf8");
  const { PRODUCTS, INDUSTRIES, COMPANY_INFO } = await bundleAndImport(
    path.join(ROOT_DIR, "src", "lib", "data.ts"),
    CACHE_DATA_FILE,
  );
  const { STATIC_PAGE_SEO, getProductSEO, getIndustrySEO } = await bundleAndImport(
    path.join(ROOT_DIR, "src", "lib", "seoConfig.ts"),
    CACHE_SEO_FILE,
  );

  const productListHtml = PRODUCTS.map(
    (p) =>
      `<li><a href="/products/${escapeHtml(p.slug)}"><strong>${escapeHtml(p.name)}</strong></a> (${escapeHtml(p.category)}): ${escapeHtml(p.shortDescription)}</li>`,
  ).join("\n");

  const industryListHtml = INDUSTRIES.map(
    (ind) =>
      `<li><a href="/industries/${escapeHtml(ind.slug)}"><strong>${escapeHtml(ind.name)}</strong></a>: ${escapeHtml(ind.description)}</li>`,
  ).join("\n");

  const routes = [
    {
      path: "/",
      title: STATIC_PAGE_SEO.home.title,
      description: STATIC_PAGE_SEO.home.description,
      heading: "Engineering Precision Into Every Process",
      changefreq: "weekly",
      priority: "1.0",
      body: `
        <p>Custom-engineered conveying, mixing, filling, and packaging equipment for India's most demanding industrial plants. 500+ installations, 15+ years experience, serving 8+ industries across 20+ Indian states.</p>
        <section>
          <h2>Our Industrial Equipment</h2>
          <ul>${productListHtml}</ul>
        </section>
        <section>
          <h2>Industries We Serve</h2>
          <ul>${industryListHtml}</ul>
        </section>`,
    },
    {
      path: "/products",
      title: STATIC_PAGE_SEO.products.title,
      description: STATIC_PAGE_SEO.products.description,
      heading: "Industrial Conveying, Mixing & Filling Equipment",
      changefreq: "weekly",
      priority: "0.9",
      body: `<ul>${productListHtml}</ul>`,
    },
    {
      path: "/industries",
      title: STATIC_PAGE_SEO.industries.title,
      description: STATIC_PAGE_SEO.industries.description,
      heading: "Industries We Serve Across India",
      changefreq: "monthly",
      priority: "0.8",
      body: `<ul>${industryListHtml}</ul>`,
    },
    {
      path: "/oem",
      title: STATIC_PAGE_SEO.oem.title,
      description: STATIC_PAGE_SEO.oem.description,
      heading: "OEM & Contract Manufacturing",
      changefreq: "weekly",
      priority: "0.9",
      body: `<p>Your Brand. Our Precision. Delivered from Faridabad. FABMACS INNOVATION is a trusted OEM manufacturing partner for industrial equipment brands, EPC contractors, and packaging companies across India, UAE, and Europe.</p><ul>${productListHtml}</ul>`,
    },
    {
      path: "/about",
      title: STATIC_PAGE_SEO.about.title,
      description: STATIC_PAGE_SEO.about.description,
      heading: "About FABMACS INNOVATION",
      changefreq: "monthly",
      priority: "0.7",
      body: `<p>Based at ${escapeHtml(COMPANY_INFO.address)}, FABMACS INNOVATION designs, fabricates, and commissions custom conveying, mixing, filling, and structural systems in MS, SS 304, and SS 316L for plants across India.</p>`,
    },
    {
      path: "/contact",
      title: STATIC_PAGE_SEO.contact.title,
      description: STATIC_PAGE_SEO.contact.description,
      heading: "Contact FABMACS INNOVATION",
      changefreq: "monthly",
      priority: "0.8",
      body: `<p>Reach our engineering team at ${escapeHtml(COMPANY_INFO.email)}. Facility: ${escapeHtml(COMPANY_INFO.address)}.</p>`,
    },
    {
      path: "/blog",
      title: STATIC_PAGE_SEO.blog.title,
      description: STATIC_PAGE_SEO.blog.description,
      heading: "Industrial Engineering Insights",
      changefreq: "weekly",
      priority: "0.7",
      body: `<p>Guides on material handling, hygienic SS 304/316L fabrication, powder blending, and automated packaging lines.</p>`,
    },
  ];

  for (const product of PRODUCTS) {
    const meta = getProductSEO(product);
    const specsHtml = Object.entries(product.specifications)
      .map(([k, v]) => `<li><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</li>`)
      .join("");
    const featuresHtml = product.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("");
    const appsHtml = product.applications.map((a) => `<li>${escapeHtml(a)}</li>`).join("");

    routes.push({
      path: `/products/${product.slug}`,
      title: meta.title,
      description: meta.description,
      heading: product.name,
      changefreq: "monthly",
      priority: "0.85",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description,
        image: `${BASE_URL}${product.image}`,
        url: `${BASE_URL}/products/${product.slug}`,
        brand: { "@type": "Brand", name: "FABMACS INNOVATION" },
      },
      body: `
        <p><strong>Category:</strong> ${escapeHtml(product.category)}</p>
        <p>${escapeHtml(product.description)}</p>
        <section><h2>Key Features</h2><ul>${featuresHtml}</ul></section>
        <section><h2>Technical Specifications</h2><ul>${specsHtml}</ul></section>
        <section><h2>Applications</h2><ul>${appsHtml}</ul></section>`,
    });
  }

  for (const ind of INDUSTRIES) {
    const meta = getIndustrySEO(ind);
    routes.push({
      path: `/industries/${ind.slug}`,
      title: meta.title,
      description: meta.description,
      heading: `${ind.name} Solutions`,
      changefreq: "monthly",
      priority: "0.8",
      body: `<p>${escapeHtml(ind.description)}</p><p>Key equipment: ${escapeHtml(ind.keyProducts.join(", "))}.</p>`,
    });
  }

  for (const r of routes) {
    const canonical = r.path === "/" ? `${BASE_URL}/` : `${BASE_URL}${r.path}`;
    const bodyHtml = renderLayout({
      title: r.heading,
      bodyHtml: r.body,
      company: COMPANY_INFO,
    });
    const html = injectPageMeta(templateHtml, {
      title: r.title,
      description: r.description,
      canonical,
      bodyHtml,
      jsonLd: r.jsonLd,
    });
    writeRoute(r.path, html);
  }

  generateSitemap(routes);
  console.log(`Prerendered ${routes.length} routes and generated sitemap.xml into dist/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
