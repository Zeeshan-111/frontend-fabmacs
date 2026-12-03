import { useEffect } from "react";
import { useLocation } from "wouter";
import { INDUSTRIES, PRODUCTS } from "@/lib/data";

const BASE_URL = "https://www.fabmacs.com";

const STATIC_ROUTE_LABELS: Record<string, string> = {
  "/products": "Products",
  "/industries": "Industries",
  "/oem": "OEM Manufacturing",
  "/about": "About Us",
  "/contact": "Contact",
  "/blog": "Blog",
};

function buildBreadcrumbSchema(pathname: string) {
  const cleanPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const items: Array<{ "@type": string; position: number; name: string; item: string }> = [
    { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
  ];

  if (cleanPath === "/") {
    return {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items,
    };
  }

  if (STATIC_ROUTE_LABELS[cleanPath]) {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: STATIC_ROUTE_LABELS[cleanPath],
      item: `${BASE_URL}${cleanPath}`,
    });
  } else if (cleanPath.startsWith("/products/")) {
    const slug = cleanPath.replace("/products/", "");
    const product = PRODUCTS.find((p) => p.slug === slug);
    items.push({ "@type": "ListItem", position: 2, name: "Products", item: `${BASE_URL}/products` });
    if (product) {
      items.push({
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${BASE_URL}/products/${product.slug}`,
      });
    }
  } else if (cleanPath.startsWith("/industries/")) {
    const slug = cleanPath.replace("/industries/", "");
    const industry = INDUSTRIES.find((i) => i.slug === slug);
    items.push({ "@type": "ListItem", position: 2, name: "Industries", item: `${BASE_URL}/industries` });
    if (industry) {
      items.push({
        "@type": "ListItem",
        position: 3,
        name: industry.name,
        item: `${BASE_URL}/industries/${industry.slug}`,
      });
    }
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  };
}

export default function SchemaOrg() {
  const [location] = useLocation();

  useEffect(() => {
    const pathname = location.split("?")[0] || "/";
    const id = "global-breadcrumb-schema";
    let el = document.querySelector(`script[data-seo-id="${id}"]`);
    if (!el) {
      el = document.createElement("script");
      el.setAttribute("type", "application/ld+json");
      el.setAttribute("data-seo-id", id);
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(buildBreadcrumbSchema(pathname));

    return () => {
      document.querySelector(`script[data-seo-id="${id}"]`)?.remove();
    };
  }, [location]);

  return null;
}
