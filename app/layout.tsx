import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ICON Electrical Engineering",
  description:
    "Professional electrical engineering services, electrician marketplace, and electrical solutions in Ghana.",
  keywords: [
    "ICON Electrical Engineering",
    "electrician Ghana",
    "electrical services Accra",
    "electrician marketplace Ghana",
    "house wiring",
    "solar installation",
    "fault finding",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#020817] text-white antialiased">
        {children}
      </body>
    </html>
  );
}