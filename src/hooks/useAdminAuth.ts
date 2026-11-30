import { useCallback, useEffect, useState } from "react";
import { useLocation } from "wouter";

export const ADMIN_TOKEN_KEY = "fabmacs_admin_token";

function isTokenExpiredLocally(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    const payload = JSON.parse(json) as { exp?: number };
    if (typeof payload.exp !== "number") return true;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function useAdminAuth(options: { redirectIfUnauthenticated?: boolean } = {}) {
  const { redirectIfUnauthenticated = true } = options;
  const [, setLocation] = useLocation();
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const clearAndRedirect = useCallback(() => {
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setIsAuthenticated(false);
    setIsChecking(false);
    if (redirectIfUnauthenticated) {
      setLocation("/admin/login");
    }
  }, [redirectIfUnauthenticated, setLocation]);

  useEffect(() => {
    let cancelled = false;

    async function verify() {
      const token = window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
      if (!token || isTokenExpiredLocally(token)) {
        if (!cancelled) clearAndRedirect();
        return;
      }

      try {
        const res = await fetch("/api/admin/verify", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cancelled) return;
        if (res.ok) {
          setIsAuthenticated(true);
          setIsChecking(false);
        } else {
          clearAndRedirect();
        }
      } catch {
        if (!cancelled) clearAndRedirect();
      }
    }

    verify();
    return () => {
      cancelled = true;
    };
  }, [clearAndRedirect]);

  const logout = useCallback(() => {
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setIsAuthenticated(false);
    setLocation("/admin/login");
  }, [setLocation]);

  return { isChecking, isAuthenticated, logout };
}
