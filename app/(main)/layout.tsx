"use client";
import { usePathname } from "next/navigation";
import { Footer } from "@/components/navigation/Footer";
import { Header } from "@/components/navigation/Header";


export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const hideNavigation = pathname === "/follow-up";

  return (
    <>
      {!hideNavigation && <Header />}

      <main>{children}</main>

      {!hideNavigation && <Footer />}
    </>
  );
}