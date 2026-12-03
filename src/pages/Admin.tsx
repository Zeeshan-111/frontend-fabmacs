import { useMemo, useState } from "react";
import { getGetLeadsQueryKey, getGetLeadStatsQueryKey, useGetLeads, useGetLeadStats } from "@/lib/api-client";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useSEO } from "@/hooks/useSEO";
import {
  Users,
  MessageSquare,
  FileText,
  Phone,
  TrendingUp,
  RefreshCw,
  Package,
  Factory,
  Search,
  Download,
  LogOut,
  MessageCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PAGE_SIZE = 20;

const TYPE_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  quote:    { label: "Quote",    color: "text-blue-700",   bg: "bg-blue-50 border-blue-200" },
  contact:  { label: "Contact",  color: "text-green-700",  bg: "bg-green-50 border-green-200" },
  callback: { label: "Callback", color: "text-orange-700", bg: "bg-orange-50 border-orange-200" },
  brochure: { label: "Brochure", color: "text-purple-700", bg: "bg-purple-50 border-purple-200" },
  oem:      { label: "OEM",      color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-200" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function parseOemField(message: string | null | undefined, prefix: string): string {
  if (!message) return "—";
  const part = message
    .split("|")
    .map((s) => s.trim())
    .find((s) => s.toLowerCase().startsWith(prefix.toLowerCase()));
  return part ? part.slice(prefix.length).trim() || "—" : "—";
}

function toWhatsAppUrl(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}`;
}

function csvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

export default function Admin() {
  useSEO({
    title: "Admin Dashboard | FABMACS INNOVATION",
    description: "Private admin portal for FABMACS INNOVATION.",
    noindex: true,
  });
  const { isChecking, isAuthenticated, logout } = useAdminAuth({ redirectIfUnauthenticated: true });
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const {
    data: leads,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useGetLeads({ query: { queryKey: getGetLeadsQueryKey(), enabled: isAuthenticated } });

  const { data: stats } = useGetLeadStats({
    query: { queryKey: getGetLeadStatsQueryKey(), enabled: isAuthenticated },
  });

  const statsRecord = (stats ?? {}) as unknown as Record<string, number | undefined>;
  const countByType = useMemo(() => {
    const all = leads ?? [];
    const countOf = (t: string) => all.filter((l) => l.type === t).length;
    return {
      total: statsRecord.total ?? all.length,
      quote: statsRecord.quote ?? statsRecord.quotes ?? countOf("quote"),
      contact: statsRecord.contact ?? statsRecord.contacts ?? countOf("contact"),
      callback: statsRecord.callback ?? statsRecord.callbacks ?? countOf("callback"),
      brochure: statsRecord.brochure ?? statsRecord.brochures ?? countOf("brochure"),
      oem: statsRecord.oem ?? statsRecord.oems ?? countOf("oem"),
    };
  }, [leads, statsRecord]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (leads ?? [])
      .filter((l) => filter === "all" || l.type === filter)
      .filter((l) => {
        if (!q) return true;
        return (
          l.name.toLowerCase().includes(q) ||
          (l.phone ?? "").toLowerCase().includes(q) ||
          (l.company ?? "").toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [leads, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleFilterChange = (tab: string) => {
    setFilter(tab);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleExportCsv = () => {
    const headers = ["Date", "Type", "Name", "Company", "Phone", "Email", "Product", "Message"];
    const rows = filtered.map((l) => [
      l.createdAt ? formatDate(String(l.createdAt)) : "",
      l.type,
      l.name,
      l.company ?? "",
      l.phone ?? "",
      l.email,
      l.product ?? "",
      l.message ?? "",
    ]);
    const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fabmacs-leads-${filter}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isChecking || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center text-gray-500">
        <RefreshCw size={22} className="animate-spin mr-2.5 text-[#0F3D8F]" />
        Verifying session...
      </div>
    );
  }

  const statCards = [
    { label: "Total",    value: countByType.total,    icon: <TrendingUp size={18} />,    color: "text-[#0F3D8F]",  bg: "bg-[#0F3D8F]/8" },
    { label: "Quote",    value: countByType.quote,    icon: <Package size={18} />,       color: "text-blue-600",   bg: "bg-blue-50" },
    { label: "Contact",  value: countByType.contact,  icon: <MessageSquare size={18} />, color: "text-green-600",  bg: "bg-green-50" },
    { label: "Callback", value: countByType.callback, icon: <Phone size={18} />,         color: "text-orange-600", bg: "bg-orange-50" },
    { label: "Brochure", value: countByType.brochure, icon: <FileText size={18} />,      color: "text-purple-600", bg: "bg-purple-50" },
    { label: "OEM",      value: countByType.oem,      icon: <Factory size={18} />,       color: "text-indigo-600", bg: "bg-indigo-50" },
  ];

  const tabCount = (tab: string) => {
    if (tab === "all") return countByType.total;
    return countByType[tab as keyof typeof countByType] ?? 0;
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] font-['Inter',sans-serif]">
      {/* Header */}
      <div className="bg-[#0D1B2A] px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src="/logo-fabmacs.jpg" alt="FABMACS INNOVATION" className="h-9 w-auto object-contain" />
          <div>
            <h1 className="text-white font-bold text-base sm:text-lg">FABMACS Admin Panel</h1>
            <p className="text-[#BFC5CC] text-xs">Leads &amp; Enquiries Dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#0F3D8F] hover:bg-[#2E7AF9] text-white text-xs sm:text-sm font-medium rounded-lg transition-colors disabled:opacity-60"
          >
            <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-red-600 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Live Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="bg-white border border-[#BFC5CC]/40 rounded-2xl p-4">
              <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center mb-2.5 ${s.color}`}>
                {s.icon}
              </div>
              <div className={`text-2xl font-black ${s.color} mb-0.5`}>{s.value}</div>
              <div className="text-xs text-gray-500 font-medium">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs + Search + Export */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
          <div className="flex gap-2 flex-wrap">
            {["all", "quote", "contact", "callback", "brochure", "oem"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => handleFilterChange(tab)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-all ${
                  filter === tab
                    ? "bg-[#0F3D8F] text-white border-[#0F3D8F]"
                    : "bg-white text-gray-600 border-[#BFC5CC]/60 hover:border-[#0F3D8F] hover:text-[#0F3D8F]"
                }`}
              >
                {tab === "all" ? "All" : TYPE_LABELS[tab]?.label}{" "}
                <span className="ml-1 text-xs opacity-75">({tabCount(tab)})</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search name, phone, company..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-[#BFC5CC]/60 rounded-lg text-sm text-[#0D1B2A] focus:outline-none focus:ring-2 focus:ring-[#0F3D8F]/30 focus:border-[#0F3D8F]"
              />
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#BFC5CC]/60 hover:border-[#0F3D8F] text-[#0D1B2A] text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 shrink-0"
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>
        </div>

        {/* Leads Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24 text-gray-400">
            <RefreshCw size={24} className="animate-spin mr-3" /> Loading leads...
          </div>
        ) : isError ? (
          <div className="bg-white border border-red-200 rounded-2xl p-12 text-center text-red-600">
            <AlertCircle size={32} className="mx-auto mb-2" />
            <p className="font-medium">Failed to load leads. Please refresh the page.</p>
          </div>
        ) : paginated.length === 0 ? (
          <div className="bg-white border border-[#BFC5CC]/40 rounded-2xl p-16 text-center text-gray-400">
            <Users size={36} className="mx-auto mb-3 opacity-40" />
            <p className="font-medium">No leads yet. Forms are live and waiting for enquiries.</p>
          </div>
        ) : (
          <>
            <div className="bg-white border border-[#BFC5CC]/40 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F5F7FA] border-b border-[#BFC5CC]/40 text-xs font-bold uppercase tracking-wider text-gray-500">
                    {filter === "oem" ? (
                      <tr>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Company</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Material</th>
                        <th className="px-4 py-3">NDA</th>
                        <th className="px-4 py-3">Message</th>
                        <th className="px-4 py-3">Actions</th>
                      </tr>
                    ) : (
                      <tr>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Company</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Message</th>
                        <th className="px-4 py-3">Actions</th>
                      </tr>
                    )}
                  </thead>
                  <tbody className="divide-y divide-[#BFC5CC]/30">
                    {paginated.map((lead) => {
                      const t = TYPE_LABELS[lead.type] ?? {
                        label: lead.type,
                        color: "text-gray-700",
                        bg: "bg-gray-50 border-gray-200",
                      };
                      const waUrl = lead.phone ? toWhatsAppUrl(lead.phone) : null;
                      return (
                        <tr key={lead.id} className="hover:bg-[#F5F7FA]/60">
                          <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                            {lead.createdAt ? formatDate(String(lead.createdAt)) : "—"}
                          </td>
                          {filter !== "oem" && (
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${t.bg} ${t.color}`}
                              >
                                {t.label}
                              </span>
                            </td>
                          )}
                          <td className="px-4 py-3 font-semibold text-[#0D1B2A] whitespace-nowrap">
                            {lead.name}
                          </td>
                          <td className="px-4 py-3 text-gray-600">{lead.company || "—"}</td>
                          <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{lead.phone || "—"}</td>
                          {filter !== "oem" && (
                            <td className="px-4 py-3 text-gray-600">
                              <a href={`mailto:${lead.email}`} className="hover:text-[#0F3D8F]">
                                {lead.email}
                              </a>
                            </td>
                          )}
                          <td className="px-4 py-3 text-gray-600">{lead.product || "—"}</td>
                          {filter === "oem" && (
                            <>
                              <td className="px-4 py-3 text-gray-600">
                                {parseOemField(lead.message, "Material:")}
                              </td>
                              <td className="px-4 py-3 text-gray-600">
                                {parseOemField(lead.message, "NDA:")}
                              </td>
                            </>
                          )}
                          <td className="px-4 py-3 text-gray-600 max-w-xs truncate" title={lead.message || ""}>
                            {filter === "oem" && parseOemField(lead.message, "Requirements:") !== "—"
                              ? parseOemField(lead.message, "Requirements:")
                              : lead.message || "—"}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              {waUrl && (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Chat on WhatsApp"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#25D366]/15 text-[#128C7E] hover:bg-[#25D366] hover:text-white text-xs font-semibold transition-colors"
                                >
                                  <MessageCircle size={12} />
                                  WA
                                </a>
                              )}
                              {lead.phone && (
                                <a
                                  href={`tel:${lead.phone}`}
                                  title="Call"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0F3D8F]/10 text-[#0F3D8F] hover:bg-[#0F3D8F] hover:text-white text-xs font-semibold transition-colors"
                                >
                                  <Phone size={12} />
                                  Call
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
                <span>
                  Page {currentPage} of {totalPages} ({filtered.length} leads)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#BFC5CC]/60 rounded-lg disabled:opacity-50"
                  >
                    <ChevronLeft size={14} /> Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#BFC5CC]/60 rounded-lg disabled:opacity-50"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
