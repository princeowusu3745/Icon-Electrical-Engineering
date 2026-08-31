"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function ConditionalNavbar() {
  const pathname = usePathname();

  const dashboardPaths = [
    "/electrician-dashboard",
    "/seller-dashboard",
  ];

  const hideNavbar = dashboardPaths.some(
    (path) =>
      pathname === path ||
      pathname.startsWith(`${path}/`)
  );

  if (hideNavbar) {
    return null;
  }

  return <Navbar />;
}