import type { Metadata } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Royal Intelligence", template: "%s · Royal Intelligence" },
  description: "Riskit Royale Growth OS",
  robots: { index: false, follow: false, nocache: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Browser extensions (Grammarly and similar) stamp attributes onto <html> and <body> before
  // React hydrates. The server never emits those attributes, so accept the DOM as the source of truth.
  return <html lang="en" suppressHydrationWarning><body suppressHydrationWarning>{children}</body></html>;
}

