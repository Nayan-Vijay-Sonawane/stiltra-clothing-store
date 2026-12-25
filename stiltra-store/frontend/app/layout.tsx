import type { Metadata } from "next";

import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/dm-sans";

import "./globals.css";

import { WishlistProvider } from "@/features/wishlist/wishlist-context";

export const metadata: Metadata = {
  title: "STILTRA | Contemporary Everyday Wear",
  description:
    "Discover contemporary everyday fashion with STILTRA. Style in every form.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <WishlistProvider>
          {children}
        </WishlistProvider>
      </body>
    </html>
  );
}