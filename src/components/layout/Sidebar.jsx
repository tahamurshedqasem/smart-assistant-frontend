"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Compass,
  Heart,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Users,
  Calendar,
  BarChart3,
  FileText,
  Bell,
  HelpCircle,
} from "lucide-react";

export default function Sidebar({ children }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(true);
  const [language, setLanguage] = useState("ar");

  const isAdmin = pathname.startsWith("/admin");

  const userLinks = [
    { href: "/", name: "الرئيسية", nameEn: "Home", icon: Home },
    { href: "/services", name: "الخدمات", nameEn: "Services", icon: Compass },
    { href: "/favorites", name: "المفضلة", nameEn: "Favorites", icon: Heart },
    { href: "/profile", name: "الملف الشخصي", nameEn: "Profile", icon: User },
  ];

  const adminLinks = [
    {
      href: "/admin/dashboard",
      name: "لوحة التحكم",
      nameEn: "Dashboard",
      icon: LayoutDashboard,
    },
    { href: "/admin/users", name: "المستخدمين", nameEn: "Users", icon: Users },
    {
      href: "/admin/services",
      name: "الخدمات",
      nameEn: "Services",
      icon: Compass,
    },
    {
      href: "/admin/bookings",
      name: "الحجوزات",
      nameEn: "Bookings",
      icon: Calendar,
    },
    {
      href: "/admin/reports",
      name: "التقارير",
      nameEn: "Reports",
      icon: BarChart3,
    },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    window.location.href = "/login";
  };

  return (
    <div
      className="flex h-screen bg-gray-100"
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      {/* Sidebar */}
      <div
        className={`${
          isOpen ? "w-64" : "w-20"
        } bg-white shadow-lg transition-all duration-300 flex flex-col`}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b">
          {isOpen ? (
            <h1 className="text-xl font-bold text-blue-600">
              {isAdmin ? "Admin Panel" : "Smart Assist"}
            </h1>
          ) : (
            <h1 className="text-xl font-bold text-blue-600 mx-auto">SA</h1>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1 hover:bg-gray-100 rounded"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 p-3 rounded-lg transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "hover:bg-gray-100 text-gray-700"
                }`}
              >
                <Icon size={20} />
                {isOpen && (
                  <span>{language === "ar" ? link.name : link.nameEn}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer Links */}
        <div className="p-4 border-t space-y-2">
          <Link
            href="/settings"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 text-gray-700"
          >
            <Settings size={20} />
            {isOpen && (
              <span>{language === "ar" ? "الإعدادات" : "Settings"}</span>
            )}
          </Link>

          <Link
            href="/help"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 text-gray-700"
          >
            <HelpCircle size={20} />
            {isOpen && <span>{language === "ar" ? "مساعدة" : "Help"}</span>}
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-red-50 text-red-600"
          >
            <LogOut size={20} />
            {isOpen && (
              <span>{language === "ar" ? "تسجيل الخروج" : "Logout"}</span>
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white shadow-sm p-4">
          <div className="flex items-center justify-end gap-4">
            <button className="p-2 hover:bg-gray-100 rounded-lg relative">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full">
                3
              </span>
            </button>

            <button
              onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
              className="px-3 py-1 bg-gray-100 rounded-lg text-sm"
            >
              {language === "ar" ? "EN" : "AR"}
            </button>

            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white">
              A
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
