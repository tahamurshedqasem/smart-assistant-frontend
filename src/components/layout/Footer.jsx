"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Mic, Facebook, Twitter, Linkedin, Github } from "lucide-react";

export default function Footer() {
  const [language, setLanguage] = useState("en");

  // Load language from localStorage
  useEffect(() => {
    const savedLang = localStorage.getItem("assistantLang");
    if (savedLang) {
      setLanguage(savedLang);
    }
  }, []);

  // Listen for language changes
  useEffect(() => {
    const handleStorageChange = () => {
      const savedLang = localStorage.getItem("assistantLang");
      if (savedLang) {
        setLanguage(savedLang);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const content = {
    en: {
      logo: "Smart Assistant",
      description:
        "Smart Assistant empowers users with intelligent voice navigation, accessibility-first design, and AI-powered interaction for a seamless digital experience.",
      quickLinks: "Quick Links",
      accessibility: "Accessibility",
      stayUpdated: "Stay Updated",
      subscribeText: "Subscribe to receive updates and new features.",
      emailPlaceholder: "Enter your email",
      subscribe: "Subscribe",
      links: {
        home: "Home",
        services: "Services",
        favorites: "Favorites",
        profile: "Profile",
        voiceGuide: "Voice Navigation Guide",
        accessibilityStatement: "Accessibility Statement",
        privacy: "Privacy Policy",
        terms: "Terms of Service",
      },
      copyright: "All rights reserved.",
    },
    ar: {
      logo: "المساعد الذكي",
      description:
        "المساعد الذكي يمكن المستخدمين من التنقل الصوتي الذكي، والتصميم القائم على إمكانية الوصول، والتفاعل المدعوم بالذكاء الاصطناعي لتجربة رقمية سلسة.",
      quickLinks: "روابط سريعة",
      accessibility: "إمكانية الوصول",
      stayUpdated: "ابق على اطلاع",
      subscribeText: "اشترك لتصلك التحديثات والميزات الجديدة.",
      emailPlaceholder: "أدخل بريدك الإلكتروني",
      subscribe: "اشتراك",
      links: {
        home: "الرئيسية",
        services: "الخدمات",
        favorites: "المفضلة",
        profile: "الملف الشخصي",
        voiceGuide: "دليل التنقل الصوتي",
        accessibilityStatement: "بيان إمكانية الوصول",
        privacy: "سياسة الخصوصية",
        terms: "شروط الخدمة",
      },
      copyright: "جميع الحقوق محفوظة.",
    },
  };

  const t = content[language] || content.en;

  return (
    <footer
      className="relative bg-gray-900 text-gray-300 pt-20 pb-10 overflow-hidden"
      role="contentinfo"
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      {/* Gradient Top Border */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500"></div>

      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12">
        {/* Logo & Description */}
        <div>
          <div className="flex items-center gap-2 text-white text-xl font-bold">
            <Mic size={22} className="text-blue-500" />
            {t.logo}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-gray-400">
            {t.description}
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-semibold mb-4">{t.quickLinks}</h4>
          <ul className="space-y-3 text-sm">
            <li>
              <Link href="/home" className="hover:text-white transition">
                {t.links.home}
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-white transition">
                {t.links.services}
              </Link>
            </li>
            <li>
              <Link href="/favorites" className="hover:text-white transition">
                {t.links.favorites}
              </Link>
            </li>
            <li>
              <Link href="/profile" className="hover:text-white transition">
                {t.links.profile}
              </Link>
            </li>
          </ul>
        </div>

        {/* Accessibility */}
        <div>
          <h4 className="text-white font-semibold mb-4">{t.accessibility}</h4>
          <ul className="space-y-3 text-sm">
            <li>
              <Link href="#" className="hover:text-white transition">
                {t.links.voiceGuide}
              </Link>
            </li>
            <li>
              <Link href="#" className="hover:text-white transition">
                {t.links.accessibilityStatement}
              </Link>
            </li>
            <li>
              <Link href="#" className="hover:text-white transition">
                {t.links.privacy}
              </Link>
            </li>
            <li>
              <Link href="#" className="hover:text-white transition">
                {t.links.terms}
              </Link>
            </li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="text-white font-semibold mb-4">{t.stayUpdated}</h4>

          <p className="text-sm text-gray-400 mb-4">{t.subscribeText}</p>

          <form className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              placeholder={t.emailPlaceholder}
              aria-label={
                language === "ar" ? "البريد الإلكتروني" : "Email address"
              }
              className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 rounded-lg text-white hover:bg-blue-700 transition"
            >
              {t.subscribe}
            </button>
          </form>

          {/* Social Icons */}
          <div className="flex gap-4 mt-6">
            <SocialIcon icon={<Facebook size={18} />} language={language} />
            <SocialIcon icon={<Twitter size={18} />} language={language} />
            <SocialIcon icon={<Linkedin size={18} />} language={language} />
            <SocialIcon icon={<Github size={18} />} language={language} />
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800 mt-16 pt-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} {t.logo}. {t.copyright}
      </div>
    </footer>
  );
}

/* ================= Social Icon ================= */

function SocialIcon({ icon, language }) {
  return (
    <a
      href="#"
      className="p-2 bg-gray-800 rounded-lg hover:bg-blue-600 transition"
      aria-label={
        language === "ar" ? "رابط وسائل التواصل الاجتماعي" : "Social media link"
      }
    >
      {icon}
    </a>
  );
}
