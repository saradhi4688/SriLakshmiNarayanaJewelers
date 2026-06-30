import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SLN Jewels - Traditional & Luxury Jewellery",
  description: "SLN Jewels offers traditional, antique, and modern jewellery in Gold, Diamond, Silver, and Platinum.",
};

import { CustomerAuthProvider } from "@/frontend/components/auth/CustomerAuthProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        <CustomerAuthProvider>
          {children}
        </CustomerAuthProvider>
      </body>
    </html>
  );
}
