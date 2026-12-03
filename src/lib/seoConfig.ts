export interface PageMeta {
  title: string;
  description: string;
  keywords?: string;
}

function clampDescription(text: string, maxLen = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 90 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\s]+$/, "")}.`;
}

export const STATIC_PAGE_SEO = {
  home: {
    title: "FABMACS INNOVATION | Industrial Equipment Manufacturer India",
    description:
      "Leading conveyor, bucket elevator, ribbon blender & auger filler manufacturer in Faridabad, India. Custom equipment for food, pharma & chemical plants.",
    keywords:
      "conveyor manufacturer Faridabad, bucket elevator manufacturer Haryana, industrial equipment manufacturer Faridabad, material handling equipment India, ribbon blender manufacturer, auger filler manufacturer, screw conveyor manufacturer, FABMACS INNOVATION",
  },
  products: {
    title: "Industrial Conveyors, Elevators & Blenders | FABMACS",
    description:
      "Explore Z bucket elevators, screw conveyors, ribbon blenders, auger fillers, belt conveyors, hoppers & platforms engineered by FABMACS in Faridabad.",
    keywords:
      "belt conveyor manufacturer Faridabad, bucket elevator manufacturer India, screw conveyor manufacturer Haryana, ribbon blender manufacturer, auger filler manufacturer, industrial conveyor Faridabad",
  },
  industries: {
    title: "Industries Served: Food, Pharma & Chemical | FABMACS",
    description:
      "Custom material handling & processing machinery for food, pharmaceutical, chemical, packaging, dairy, nutraceutical, cosmetic & agriculture plants.",
    keywords:
      "industrial equipment food processing, conveyor manufacturer pharma, material handling chemical industry, packaging equipment manufacturer Faridabad, dairy equipment India",
  },
  oem: {
    title: "OEM & Contract Manufacturing Faridabad | FABMACS",
    description:
      "White-label & OEM manufacturing of bucket elevators, screw conveyors, ribbon blenders & conveyors in MS/SS grades for India, UAE & Europe.",
    keywords:
      "OEM conveyor manufacturer India, white label bucket elevator manufacturer, contract manufacturing screw conveyor Faridabad, OEM ribbon blender India, custom conveyor OEM Haryana",
  },
  about: {
    title: "About FABMACS INNOVATION | Manufacturer Since 2009",
    description:
      "Founded in 2009 in Faridabad, Haryana, FABMACS builds custom conveyors, elevators, blenders & fillers with 500+ installations across 20+ Indian states.",
    keywords:
      "FABMACS INNOVATION about, industrial equipment manufacturer Faridabad since 2009, conveyor manufacturer Haryana history, material handling company India",
  },
  contact: {
    title: "Contact FABMACS INNOVATION | Request Equipment Quote",
    description:
      "Get a custom equipment quote from FABMACS INNOVATION, Plot 18, 16/6 Mathura Road, Old Faridabad, Haryana. Email info@fabmacs.com (Mon–Sat).",
    keywords:
      "contact FABMACS INNOVATION, industrial equipment quote Faridabad, conveyor manufacturer contact India, get quote material handling equipment",
  },
  blog: {
    title: "Engineering Blog: Conveying & Material Handling | FABMACS",
    description:
      "Technical guides on conveyor selection, cGMP compliance, bucket elevator maintenance, ribbon blenders & auger filler accuracy by FABMACS engineers.",
    keywords:
      "industrial equipment blog India, conveyor selection guide, material handling tips, bucket elevator maintenance, food processing equipment articles, FABMACS INNOVATION blog",
  },
} as const;

export function getProductSEO(product: { name: string; shortDescription: string }): PageMeta {
  return {
    title: `${product.name} Manufacturer India | FABMACS`,
    description: clampDescription(
      `${product.name} by FABMACS, Faridabad — ${product.shortDescription} Custom MS/SS fabrication & pan-India installation.`,
    ),
    keywords: `${product.name} manufacturer Faridabad, ${product.name} manufacturer India, industrial equipment Haryana, FABMACS INNOVATION ${product.name}`,
  };
}

export function getIndustrySEO(industry: { name: string; description: string }): PageMeta {
  return {
    title: `${industry.name} Equipment & Conveyors | FABMACS`,
    description: clampDescription(
      `${industry.name} machinery by FABMACS, Faridabad: ${industry.description}`,
    ),
    keywords: `${industry.name} equipment manufacturer India, ${industry.name} conveyor Faridabad, industrial equipment ${industry.name} sector, FABMACS INNOVATION`,
  };
}
