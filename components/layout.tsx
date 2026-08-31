import Navbar from "./Navbar";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#050706] text-white">
      <Navbar />

      <main>{children}</main>
    </div>
  );
}