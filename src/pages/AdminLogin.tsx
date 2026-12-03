import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { ADMIN_TOKEN_KEY, useAdminAuth } from "@/hooks/useAdminAuth";
import { useSEO } from "@/hooks/useSEO";

export default function AdminLogin() {
  useSEO({
    title: "Admin Login | FABMACS INNOVATION",
    description: "Private admin login for FABMACS INNOVATION.",
    noindex: true,
  });
  const [, setLocation] = useLocation();
  const { isChecking, isAuthenticated } = useAdminAuth({ redirectIfUnauthenticated: false });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isChecking && isAuthenticated) {
      setLocation("/admin");
    }
  }, [isChecking, isAuthenticated, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setError(data.error || "Invalid credentials. Please try again.");
        return;
      }
      window.sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setLocation("/admin");
    } catch {
      setError("Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center px-4 py-12 font-['Inter',sans-serif]">
      <div className="w-full max-w-md bg-white border border-[#BFC5CC]/50 rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-[#0D1B2A] px-6 py-6 text-center">
          <div className="inline-flex items-center justify-center bg-white/10 px-4 py-2 rounded-xl mb-3">
            <img
              src="/logo-fabmacs.jpg"
              alt="FABMACS INNOVATION"
              className="h-10 w-auto object-contain"
            />
          </div>
          <h1 className="text-white font-bold text-lg">FABMACS INNOVATION</h1>
          <p className="text-[#BFC5CC] text-xs mt-1">Admin Panel Sign In</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:ring-2 focus:ring-[#0F3D8F]/30 focus:border-[#0F3D8F]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full border border-gray-200 rounded-lg pl-3.5 pr-10 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:ring-2 focus:ring-[#0F3D8F]/30 focus:border-[#0F3D8F]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0F3D8F]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 font-medium" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#0F3D8F] hover:bg-[#2E7AF9] disabled:opacity-60 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <Lock size={15} />
                Login to Admin Panel
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
