import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";

export default function NotFound() {
  useSEO({
    title: "Page Not Found | FABMACS INNOVATION",
    description: "The requested page could not be found on FABMACS INNOVATION.",
    noindex: true,
  });

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F5F7FA] px-4 pt-16">
      <Card className="w-full max-w-md mx-4 border-[#BFC5CC]/50 shadow-sm">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center mb-3 gap-2.5">
            <AlertCircle className="h-7 w-7 text-[#0F3D8F]" />
            <h1 className="text-2xl font-bold text-[#0D1B2A]">404 — Page Not Found</h1>
          </div>

          <p className="mt-2 text-sm text-gray-600 leading-relaxed">
            The page you are looking for may have been moved or does not exist.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/">
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F3D8F] text-white text-sm font-semibold cursor-pointer hover:bg-[#0D1B2A] transition-colors">
                <ArrowLeft size={15} /> Back to Home
              </span>
            </Link>
            <Link href="/products">
              <span className="inline-flex items-center px-4 py-2 rounded-lg border border-[#BFC5CC] text-[#0D1B2A] text-sm font-semibold cursor-pointer hover:bg-gray-100 transition-colors">
                Browse Products
              </span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
