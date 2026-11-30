import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  FileUp,
  Factory,
  PackageCheck,
  ShieldCheck,
  Ruler,
  Layers,
  Tag,
  Globe2,
  Building2,
} from "lucide-react";
import { PRODUCTS } from "@/lib/data";
import { useSEO, BASE_URL } from "@/hooks/useSEO";
import OemModal, { OemEnquiryForm } from "@/components/modals/OemModal";

function RevealSection({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const steps = [
  {
    step: "01",
    icon: <FileUp size={22} className="text-[#2E7AF9]" />,
    title: "Share Your Requirements",
    desc: "Send drawings, specs, or product idea. We review and respond within 24 hours.",
  },
  {
    step: "02",
    icon: <Factory size={22} className="text-[#2E7AF9]" />,
    title: "We Manufacture",
    desc: "Fabricated in MS or SS grade at our Old Faridabad facility — exact to your specifications and capacity.",
  },
  {
    step: "03",
    icon: <PackageCheck size={22} className="text-[#2E7AF9]" />,
    title: "Delivered Under Your Brand",
    desc: "Dispatched with your label and packaging. Full NDA protection throughout the process.",
  },
];

const whyPartners = [
  {
    icon: <Building2 size={20} className="text-[#2E7AF9]" />,
    title: "Direct Manufacturer",
    desc: "No middlemen — better pricing and faster delivery from our Faridabad facility.",
  },
  {
    icon: <Layers size={20} className="text-[#2E7AF9]" />,
    title: "MS & SS Grade Fabrication",
    desc: "SS 304 and SS 316 available for food, pharma, and chemical industries.",
  },
  {
    icon: <Ruler size={20} className="text-[#2E7AF9]" />,
    title: "Custom to Your Drawings",
    desc: "Any size, capacity, and configuration — we fabricate to your exact specs.",
  },
  {
    icon: <ShieldCheck size={20} className="text-[#2E7AF9]" />,
    title: "NDA Protected",
    desc: "Full confidentiality agreement signed before every project begins.",
  },
  {
    icon: <Tag size={20} className="text-[#2E7AF9]" />,
    title: "White-Label Supply",
    desc: "Your brand, your label, your packaging — our precision manufacturing.",
  },
  {
    icon: <Globe2 size={20} className="text-[#2E7AF9]" />,
    title: "India, UAE & Europe Export",
    desc: "Export-ready supply from Old Faridabad, Haryana, India.",
  },
];

export default function Oem() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");

  useSEO({
    title: "OEM & Contract Manufacturing | FABMACS INNOVATION Faridabad",
    description:
      "FABMACS INNOVATION offers OEM and white-label manufacturing of bucket elevators, screw conveyors, ribbon blenders and conveyor systems from Faridabad India. Custom MS & SS grade fabrication for food, pharma, chemical industries. Export to UAE and Europe.",
    canonical: `${BASE_URL}/oem`,
    keywords:
      "OEM conveyor manufacturer India, white label bucket elevator manufacturer, contract manufacturing screw conveyor Faridabad, OEM ribbon blender India, custom conveyor OEM Haryana, industrial equipment white label manufacturer",
    schema: {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "OEM Contract Manufacturing",
      provider: {
        "@type": "Organization",
        name: "FABMACS INNOVATION",
        url: BASE_URL,
        address: {
          "@type": "PostalAddress",
          streetAddress: "Plot No. 18, 16/6 Mathura Road",
          addressLocality: "Old Faridabad",
          addressRegion: "Haryana",
          addressCountry: "IN",
        },
      },
      description:
        "OEM and white-label manufacturing of industrial conveying mixing and filling equipment",
      areaServed: ["India", "UAE", "Europe"],
      serviceType: "OEM Manufacturing",
    },
  });

  const openModalForProduct = (productName = "") => {
    setSelectedProduct(productName);
    setModalOpen(true);
  };

  return (
    <div className="pt-16 overflow-x-hidden">
      {/* SECTION 1 — HERO */}
      <section className="relative fabmacs-gradient py-24 overflow-hidden">
        <div className="absolute inset-0 hero-grid" />
        <div className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full border border-[#2E7AF9]/15" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#2E7AF9]/15 border border-[#2E7AF9]/30 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E7AF9]" />
              <span className="text-[#BFC5CC] text-xs font-medium tracking-wide uppercase">
                White-Label &amp; Contract Manufacturing · Faridabad, India
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.08] tracking-tight mb-4">
              OEM &amp; Contract Manufacturing
            </h1>
            <p className="text-xl sm:text-2xl font-bold text-[#2E7AF9] mb-5">
              Your Brand. Our Precision. Delivered from Faridabad.
            </p>
            <p className="text-[#BFC5CC] text-base sm:text-lg leading-relaxed mb-8 max-w-2xl">
              FABMACS INNOVATION is a trusted OEM manufacturing partner for industrial equipment brands,
              EPC contractors, and packaging companies across India, UAE, and Europe. We manufacture to
              your drawings and brand — with complete confidentiality.
            </p>
            <button
              type="button"
              onClick={() => openModalForProduct("")}
              className="px-8 py-4 bg-[#2E7AF9] hover:bg-white hover:text-[#0F3D8F] text-white font-bold rounded-xl transition-all text-base inline-flex items-center gap-2 group"
            >
              Send OEM Enquiry
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2 — HOW IT WORKS */}
      <section className="py-20 bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center mb-12">
            <p className="text-[#0F3D8F] text-xs font-bold uppercase tracking-widest mb-3">
              Process
            </p>
            <h2 className="text-3xl lg:text-4xl font-black text-[#0D1B2A]">
              How Our OEM Partnership Works
            </h2>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((s, i) => (
              <RevealSection key={s.step} delay={i * 0.08}>
                <div className="bg-white border border-[#BFC5CC]/40 rounded-2xl p-7 h-full">
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-[#0F3D8F]/8 flex items-center justify-center">
                      {s.icon}
                    </div>
                    <span className="text-3xl font-black text-[#0F3D8F]/20">{s.step}</span>
                  </div>
                  <h3 className="font-bold text-[#0D1B2A] text-lg mb-2">{s.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3 — PRODUCTS GRID */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center mb-12">
            <p className="text-[#0F3D8F] text-xs font-bold uppercase tracking-widest mb-3">
              Equipment Catalogue
            </p>
            <h2 className="text-3xl lg:text-4xl font-black text-[#0D1B2A]">
              Products Available for OEM Supply
            </h2>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRODUCTS.map((product, i) => (
              <RevealSection key={product.id} delay={i * 0.04}>
                <div className="bg-white border border-[#BFC5CC]/50 rounded-2xl p-6 h-full flex flex-col justify-between card-hover">
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">
                      {product.category}
                    </p>
                    <h3 className="text-lg font-bold text-[#0D1B2A] mb-3">{product.name}</h3>
                    <div className="flex flex-wrap items-center gap-2 mb-5">
                      <span className="px-2.5 py-1 rounded-full bg-[#F5F7FA] text-[#0F3D8F] text-xs font-semibold border border-[#0F3D8F]/15">
                        MS &amp; SS Grade Available
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
                        <CheckCircle2 size={14} className="text-green-600" />
                        Available for OEM
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openModalForProduct(product.name)}
                    className="w-full py-2.5 px-4 bg-[#0F3D8F] hover:bg-[#2E7AF9] text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 group"
                  >
                    Get OEM Quote
                    <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 — WHY FABMACS */}
      <section className="py-20 bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center mb-12">
            <p className="text-[#0F3D8F] text-xs font-bold uppercase tracking-widest mb-3">
              Advantages
            </p>
            <h2 className="text-3xl lg:text-4xl font-black text-[#0D1B2A]">
              Why OEM Partners Choose FABMACS
            </h2>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {whyPartners.map((item, i) => (
              <RevealSection key={item.title} delay={i * 0.05}>
                <div className="bg-white border border-[#BFC5CC]/40 rounded-2xl p-6 flex items-start gap-4 h-full">
                  <div className="w-11 h-11 rounded-xl bg-[#0F3D8F]/8 flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-[#0D1B2A] mb-1">{item.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — INLINE FORM */}
      <section id="oem-enquiry" className="py-20 bg-[#0D1B2A] relative overflow-hidden">
        <div className="absolute inset-0 hero-grid opacity-40" />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center mb-10">
            <p className="text-[#2E7AF9] text-xs font-bold uppercase tracking-widest mb-3">
              Direct OEM Desk
            </p>
            <h2 className="text-3xl lg:text-4xl font-black text-white mb-3">
              Send OEM Enquiry
            </h2>
            <p className="text-[#BFC5CC] text-sm sm:text-base">
              All enquiries strictly confidential. We respond within 24 hours.
            </p>
          </RevealSection>

          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl">
            <OemEnquiryForm />
          </div>
        </div>
      </section>

      <OemModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultProduct={selectedProduct}
      />
    </div>
  );
}
