import React from "react";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { ThemeProvider } from "@/context/ThemeContext";
import AddToCartModal from "@/components/AddToCartModal";
import { Toaster } from "react-hot-toast";
import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import dynamic from "next/dynamic";

// Self-hosted, zero-layout-shift Google Fonts (eliminates render-blocking stylesheet)
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const oswald = Oswald({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-oswald",
});

// Lazy load non-critical customer chat widget (reduces initial JavaScript execution)
const ChatSupport = dynamic(() => import("@/components/ChatSupport"), {
  ssr: false,
});

export const metadata: Metadata = {
  title: "SOLE ARCHIVE® | Premium Sneaker & Footwear E-Commerce",
  description:
    "Buy authentic high-end sneakers, streetwear drops, athletic and fashion shoes in Pakistan. 100% genuine guaranteed with fast cash on delivery.",
  keywords: "sneakers, shoes, nike, adidas, yeezy, jordan, e-commerce, pakistan, streetwear",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${oswald.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("sole_theme");if(t==="light"||(!t&&window.matchMedia("(prefers-color-scheme: light)").matches)){document.documentElement.classList.remove("dark");document.documentElement.classList.add("light");}else{document.documentElement.classList.add("dark");document.documentElement.classList.remove("light");}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-brand-dark text-brand-text font-sans antialiased min-h-screen flex flex-col selection:bg-brand-500 selection:text-black">
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 3500,
                    style: {
                      background: "#14151a",
                      color: "#ffffff",
                      border: "1px solid #262832",
                      fontSize: "13px",
                      borderRadius: "12px",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                    },
                  }}
                />
                {children}
                <AddToCartModal />
                <ChatSupport />
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
