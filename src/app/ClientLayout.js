"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

export default function ClientLayout({ children }) {
  const pathname = usePathname();
  const [language, setLanguage] = useState("ar"); // Default to Arabic

  // Check if current route is admin panel
  const isAdminRoute = pathname?.startsWith("/admin");

  // Load language from localStorage
  useEffect(() => {
    const savedLang = localStorage.getItem("assistantLang");
    if (savedLang) {
      setLanguage(savedLang);
    }
  }, []);

  // Update direction and font based on language
  useEffect(() => {
    // Set document direction
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

    // Apply font to html element
    if (language === "ar") {
      document.documentElement.style.fontFamily =
        "var(--font-cairo), sans-serif";
      document.documentElement.classList.add("arabic-font");
      document.documentElement.classList.remove("latin-font");
    } else {
      document.documentElement.style.fontFamily =
        "var(--font-geist-sans), sans-serif";
      document.documentElement.classList.add("latin-font");
      document.documentElement.classList.remove("arabic-font");
    }
  }, [language]);

  return (
    <>
      {!isAdminRoute && <Navbar />}
      <main>{children}</main>
      {!isAdminRoute && <Footer />}
    </>
  );
}
