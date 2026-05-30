"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Compass,
  Calendar,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  FileText,
  Home,
  Star,
  MessageCircle,
  HelpCircle,
} from "lucide-react";

export default function AdminSidebar({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);

  const navigation = [
    { href: "/admin/dashboard", name: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/users", name: "Users", icon: Users },
    { href: "/admin/services", name: "Services", icon: Compass },
    { href: "/admin/bookings", name: "Bookings", icon: Calendar },
    { href: "/admin/reports", name: "Reports", icon: BarChart3 },

  ];

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    router.push("/login");
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div
        className={`${
          isOpen ? "w-64" : "w-20"
        } bg-white shadow-lg transition-all duration-300 flex flex-col fixed h-full`}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b">
          {isOpen ? (
            <h1 className="text-xl font-bold text-blue-600">Admin Panel</h1>
          ) : (
            <h1 className="text-xl font-bold text-blue-600 mx-auto">AP</h1>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1 hover:bg-gray-100 rounded"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Admin Info */}
        {isOpen && (
          <div className="p-4 bg-blue-50 m-4 rounded-lg">
            <p className="font-semibold">Admin User</p>
            <p className="text-sm text-gray-600">admin@example.com</p>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 p-3 rounded-lg transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "hover:bg-gray-100 text-gray-700"
                }`}
              >
                <Icon size={20} />
                {isOpen && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t">
          <Link
            href="/"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 text-gray-700 mb-2"
          >
            <Home size={20} />
            {isOpen && <span>View Site</span>}
          </Link>

          <Link
            href="/admin/help"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 text-gray-700 mb-2"
          >
            <HelpCircle size={20} />
            {isOpen && <span>Help</span>}
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-red-50 text-red-600"
          >
            <LogOut size={20} />
            {isOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div
        className={`flex-1 ${isOpen ? "ml-64" : "ml-20"} transition-all duration-300`}
      >
        {/* Header */}
        <header className="bg-white shadow-sm p-4 sticky top-0 z-10">
          <div className="flex items-center justify-end gap-4">
            <button className="p-2 hover:bg-gray-100 rounded-lg relative">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                3
              </span>
            </button>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-semibold">Admin User</p>
                <p className="text-sm text-gray-500">Super Admin</p>
              </div>
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                A
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
