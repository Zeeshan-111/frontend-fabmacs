import { createRoot } from "react-dom/client";
import { setAuthTokenGetter, setBaseUrl } from "@/lib/api-client";
import App from "./App";
import "./index.css";

// When the frontend (Vercel) and backend (Railway) are deployed to different
// origins, VITE_API_URL points requests at the backend. If unset, API calls
// remain relative ("/api/..."), preserving the original same-origin behavior.
const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
if (apiUrl) {
  setBaseUrl(apiUrl);
}

setAuthTokenGetter(() => {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem("fabmacs_admin_token");
});

createRoot(document.getElementById("root")!).render(<App />);
