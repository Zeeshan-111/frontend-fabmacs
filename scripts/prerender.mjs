import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");
const CACHE_FILE = path.join(ROOT_DIR, "node_modules", ".cache", "prerender-data.mjs");
const BASE_URL = "https://www.fabmacs.com";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function loadSiteData() {
  fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
  await build({
    entryPoints: [path.join(ROOT_DIR, "src", "lib", "data.ts")],
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: CACHE_FILE,
    logLevel: "silent",
  });
  try {
    return await import(`${pathToFileURL(CACHE_FILE).href}?t=${Date.now()}`);
  } finally {
    fs.rmSync(CACHE_FILE, { force: true });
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

function injectPageMeta(templateHtml, { title, description, canonical, bodyHtml }) {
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

  if (/<link\s+rel="canonical"/i.test(html)) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${safeCanonical}" />\n${prerenderStyle}`,
    );
  } else {
    html = html.replace(
      /<\/head>/i,
      `  <link rel="canonical" href="${safeCanonical}" />\n${prerenderStyle}\n  </head>`,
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

async function main() {
  const indexHtmlPath = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error("dist/index.html not found. Run vite build first.");
  }

  const templateHtml = fs.readFileSync(indexHtmlPath, "utf8");
  const { PRODUCTS, INDUSTRIES, COMPANY_INFO } = await loadSiteData();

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
      title: "FABMACS INNOVATION | Industrial Equipment Manufacturer in Faridabad, India",
      description:
        "FABMACS INNOVATION — Leading conveyor, bucket elevator, ribbon blender & auger filler manufacturer in Faridabad, Haryana. Custom industrial equipment for food, pharma, chemical & packaging industries across India.",
      heading: "Engineering Precision Into Every Process",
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
      title: "Industrial Conveying & Packaging Products | FABMACS INNOVATION",
      description:
        "Explore FABMACS INNOVATION's complete range of Z bucket elevators, inclined bucket elevators, screw conveyors, ribbon blenders, auger fillers, belt conveyors, hoppers, and platforms.",
      heading: "Industrial Conveying, Mixing & Filling Equipment",
      body: `<ul>${productListHtml}</ul>`,
    },
    {
      path: "/industries",
      title: "Industries Served | FABMACS INNOVATION Faridabad",
      description:
        "Custom material handling and processing machinery for Food Processing, Pharmaceutical, Packaging, Chemical, Cosmetic, Nutraceutical, Dairy, and Agriculture.",
      heading: "Industries We Serve Across India",
      body: `<ul>${industryListHtml}</ul>`,
    },
    {
      path: "/oem",
      title: "OEM & Contract Manufacturing | FABMACS INNOVATION Faridabad",
      description:
        "FABMACS INNOVATION offers OEM and white-label manufacturing of bucket elevators, screw conveyors, ribbon blenders and conveyor systems from Faridabad India. Custom MS & SS grade fabrication for food, pharma, chemical industries. Export to UAE and Europe.",
      heading: "OEM & Contract Manufacturing",
      body: `<p>Your Brand. Our Precision. Delivered from Faridabad. FABMACS INNOVATION is a trusted OEM manufacturing partner for industrial equipment brands, EPC contractors, and packaging companies across India, UAE, and Europe.</p><ul>${productListHtml}</ul>`,
    },
    {
      path: "/about",
      title: "About Us | FABMACS INNOVATION — Faridabad, India",
      description:
        "Learn about FABMACS INNOVATION, an ISO-oriented industrial machinery manufacturer in Old Faridabad with 15+ years of engineering expertise and 500+ installations.",
      heading: "About FABMACS INNOVATION",
      body: `<p>Based at ${escapeHtml(COMPANY_INFO.address)}, FABMACS INNOVATION designs, fabricates, and commissions custom conveying, mixing, filling, and structural systems in MS, SS 304, and SS 316L for plants across India.</p>`,
    },
    {
      path: "/contact",
      title: "Contact Us & Request a Quote | FABMACS INNOVATION",
      description:
        "Contact FABMACS INNOVATION in Old Faridabad, Haryana for custom conveyor, bucket elevator, ribbon blender, and auger filler quotations.",
      heading: "Contact FABMACS INNOVATION",
      body: `<p>Reach our engineering team at ${escapeHtml(COMPANY_INFO.email)}. Facility: ${escapeHtml(COMPANY_INFO.address)}.</p>`,
    },
    {
      path: "/blog",
      title: "Engineering Insights & Blog | FABMACS INNOVATION",
      description:
        "Technical articles and guides on selecting bucket elevators, screw conveyors, ribbon blenders, and auger fillers for industrial plants.",
      heading: "Industrial Engineering Insights",
      body: `<p>Guides on material handling, hygienic SS 304/316L fabrication, powder blending, and automated packaging lines.</p>`,
    },
  ];

  for (const product of PRODUCTS) {
    const specsHtml = Object.entries(product.specifications)
      .map(([k, v]) => `<li><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</li>`)
      .join("");
    const featuresHtml = product.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("");
    const appsHtml = product.applications.map((a) => `<li>${escapeHtml(a)}</li>`).join("");

    routes.push({
      path: `/products/${product.slug}`,
      title: `${product.name} Manufacturer in Faridabad, India | FABMACS INNOVATION`,
      description: `${product.name} — ${product.shortDescription} Custom engineered by FABMACS INNOVATION, Faridabad.`,
      heading: product.name,
      body: `
        <p><strong>Category:</strong> ${escapeHtml(product.category)}</p>
        <p>${escapeHtml(product.description)}</p>
        <section><h2>Key Features</h2><ul>${featuresHtml}</ul></section>
        <section><h2>Technical Specifications</h2><ul>${specsHtml}</ul></section>
        <section><h2>Applications</h2><ul>${appsHtml}</ul></section>`,
    });
  }

  for (const ind of INDUSTRIES) {
    routes.push({
      path: `/industries/${ind.slug}`,
      title: `${ind.name} Equipment & Conveyors | FABMACS INNOVATION`,
      description: `${ind.name} — ${ind.description}`,
      heading: `${ind.name} Solutions`,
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
    });
    writeRoute(r.path, html);
  }

  console.log(`Prerendered ${routes.length} routes into dist/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
