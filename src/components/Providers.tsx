"use client";

import { usePathname } from "next/navigation";
import { CartProvider } from "@/context/cart-context";
import { AuthProvider } from "@/context/auth-context";
import { LocaleProvider } from "@/context/locale-context";
import { SiteBrandingProvider } from "@/context/site-branding-context";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartToastStack } from "@/components/cart/CartToastStack";
import { BookingFab } from "@/components/layout/BookingFab";

export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isDemoGuide = pathname === "/demo" || pathname.startsWith("/demo/");

  return (
    <LocaleProvider>
      <SiteBrandingProvider>
        <AuthProvider>
          <CartProvider>
          {isAdmin || isDemoGuide ? (
            children
          ) : (
              <>
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
                <CartToastStack />
                <BookingFab />
              </>
            )}
          </CartProvider>
        </AuthProvider>
      </SiteBrandingProvider>
    </LocaleProvider>
  );
}
