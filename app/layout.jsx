import "./globals.css";

export const metadata = {
  title: "SquircleLab — CSS corner-shape, Superellipse & SVG Path Studio",
  description:
    "Pure JavaScript studio for designing CSS corner-shape squircles, superellipse(n) geometry, and cross-browser SVG clip-path fallbacks.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="apple-font min-h-screen antialiased selection:bg-orange-500/20">
        {children}
      </body>
    </html>
  );
}
