import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, Loader2, ArrowRight } from "lucide-react";
import { useSubmitOem } from "@/lib/api-client";

const OEM_PRODUCTS = [
  "Z Bucket Elevator",
  "Inclined Bucket Elevator",
  "Screw Conveyor",
  "Ribbon Blender",
  "Toy Conveyor",
  "Belt Conveyor",
  "Modular Belt Conveyor",
  "Auger Filler",
  "Hoppers",
  "Platforms",
  "Multiple Products",
  "Custom System",
];

const MATERIAL_OPTIONS = [
  "Mild Steel (MS)",
  "SS 304",
  "SS 316",
  "Not Sure",
];

const INDUSTRY_OPTIONS = [
  "Food Processing",
  "Pharmaceutical",
  "Packaging",
  "Chemical",
  "Cosmetic",
  "Nutraceutical",
  "Dairy",
  "Agriculture",
  "Other",
];

const NDA_OPTIONS = [
  "Yes — Please send NDA",
  "No — Not required",
];

interface FormProps {
  defaultProduct?: string;
  onSuccessClose?: () => void;
  resetSignal?: number;
}

const inputClass =
  "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0D1B2A] bg-white focus:outline-none focus:ring-2 focus:ring-[#0F3D8F]/30 focus:border-[#0F3D8F]";
const labelClass = "block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5";

export function OemEnquiryForm({ defaultProduct = "", onSuccessClose, resetSignal }: FormProps) {
  const [form, setForm] = useState({
    name: "",
    company: "",
    phone: "",
    email: "",
    product: defaultProduct,
    material: "",
    quantity: "",
    industry: "",
    nda_required: "",
    requirements: "",
  });
  const [success, setSuccess] = useState(false);

  const mutation = useSubmitOem();

  useEffect(() => {
    setForm((prev) => ({ ...prev, product: defaultProduct }));
  }, [defaultProduct]);

  useEffect(() => {
    if (resetSignal === undefined) return;
    setSuccess(false);
    setForm({
      name: "",
      company: "",
      phone: "",
      email: "",
      product: defaultProduct,
      material: "",
      quantity: "",
      industry: "",
      nda_required: "",
      requirements: "",
    });
  }, [resetSignal, defaultProduct]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(
      {
        data: {
          name: form.name,
          company: form.company,
          phone: form.phone,
          email: form.email,
          product: form.product,
          material: form.material || null,
          quantity: form.quantity || null,
          industry: form.industry || null,
          nda_required: form.nda_required || null,
          requirements: form.requirements || null,
        },
      },
      {
        onSuccess: () => setSuccess(true),
      },
    );
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-[#0D1B2A] mb-2">OEM Enquiry Received!</h3>
        <p className="text-sm text-gray-500 mb-6">
          Thank you! Our OEM team will contact you within 24 hours.
        </p>
        {onSuccessClose ? (
          <button
            type="button"
            onClick={onSuccessClose}
            className="px-6 py-2.5 bg-[#0F3D8F] text-white rounded-lg text-sm font-medium"
          >
            Close
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setSuccess(false);
              setForm({
                name: "",
                company: "",
                phone: "",
                email: "",
                product: defaultProduct,
                material: "",
                quantity: "",
                industry: "",
                nda_required: "",
                requirements: "",
              });
            }}
            className="px-6 py-2.5 bg-[#0F3D8F] text-white rounded-lg text-sm font-medium"
          >
            Send Another Enquiry
          </button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Full Name *</label>
          <input
            name="name"
            required
            value={form.name}
            onChange={handleChange}
            placeholder="Rajesh Kumar"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Company Name *</label>
          <input
            name="company"
            required
            value={form.company}
            onChange={handleChange}
            placeholder="Your Company"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Phone Number *</label>
          <input
            name="phone"
            required
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 98765 43210"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Email Address *</label>
          <input
            name="email"
            required
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@company.com"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Product Required *</label>
          <select name="product" required value={form.product} onChange={handleChange} className={inputClass}>
            <option value="">Select product</option>
            {OEM_PRODUCTS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Material Preference</label>
          <select name="material" value={form.material} onChange={handleChange} className={inputClass}>
            <option value="">Select material...</option>
            {MATERIAL_OPTIONS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Approximate Quantity</label>
          <input
            name="quantity"
            value={form.quantity}
            onChange={handleChange}
            placeholder="e.g. 5 units / monthly batch"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Your Industry</label>
          <select name="industry" value={form.industry} onChange={handleChange} className={inputClass}>
            <option value="">Select industry...</option>
            {INDUSTRY_OPTIONS.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>NDA Required?</label>
        <select name="nda_required" value={form.nda_required} onChange={handleChange} className={inputClass}>
          <option value="">Select NDA preference...</option>
          {NDA_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass}>Requirements / Drawings</label>
        <textarea
          name="requirements"
          rows={3}
          value={form.requirements}
          onChange={handleChange}
          placeholder="Describe your OEM requirements, quantity needed, and whether you have drawings..."
          className={`${inputClass} resize-none`}
        />
      </div>

      {mutation.isError && (
        <p className="text-sm text-red-500">Something went wrong. Please try again.</p>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="w-full py-3 bg-[#0F3D8F] hover:bg-[#2E7AF9] disabled:opacity-60 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        {mutation.isPending ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            Send OEM Enquiry
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProduct?: string;
}

export default function OemModal({ isOpen, onClose, defaultProduct = "" }: ModalProps) {
  const [resetSignal, setResetSignal] = useState(0);

  const handleClose = () => {
    onClose();
    setTimeout(() => setResetSignal((s) => s + 1), 300);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm"
            onClick={handleClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg pointer-events-auto overflow-hidden">
              <div className="fabmacs-gradient px-6 py-5 flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">Send OEM Enquiry</h2>
                  <p className="text-[#BFC5CC] text-sm mt-0.5">All enquiries are NDA-protected · 24h response</p>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-white/70 hover:text-white transition-colors mt-0.5"
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 max-h-[75vh] overflow-y-auto">
                <OemEnquiryForm
                  defaultProduct={defaultProduct}
                  onSuccessClose={handleClose}
                  resetSignal={resetSignal}
                />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
