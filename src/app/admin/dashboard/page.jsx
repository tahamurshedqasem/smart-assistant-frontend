"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Compass,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Eye as EyeIcon,
  EyeOff,
  Sun,
  Moon,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import api from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [language, setLanguage] = useState("en");
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Data states
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalServices: 0,
    totalBookings: 0,
    totalRevenue: 0,
    usersChange: 0,
    servicesChange: 0,
    bookingsChange: 0,
    revenueChange: 0,
  });

  const [recentBookings, setRecentBookings] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [chartData, setChartData] = useState({
    labels: [],
    bookings: [],
    users: [],
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  /* ================= LOAD DASHBOARD DATA ================= */
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Load statistics
      const statsResponse = await api.get("/admin/statistics");
      if (statsResponse.data) {
        setStats(statsResponse.data);
      }

      // Load recent bookings
      const bookingsResponse = await api.get("/admin/bookings/recent");
      if (bookingsResponse.data) {
        setRecentBookings(bookingsResponse.data);
      }

      // Load recent users
      const usersResponse = await api.get("/admin/users/recent");
      if (usersResponse.data) {
        setRecentUsers(usersResponse.data);
      }

      // Load chart data
      const chartResponse = await api.get("/admin/chart-data");
      if (chartResponse.data) {
        setChartData(chartResponse.data);
      }
    } catch (error) {
      console.error("Error loading dashboard:", error);
      if (error.response?.status === 401) {
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setTimeout(() => setRefreshing(false), 1000);
  };

  /* ================= ACCESSIBILITY SETTINGS ================= */
  useEffect(() => {
    const savedLang = localStorage.getItem("assistantLang");
    const savedContrast = localStorage.getItem("highContrast");
    const savedTextSize = localStorage.getItem("largeText");

    if (savedLang) setLanguage(savedLang);
    if (savedContrast) setHighContrast(savedContrast === "true");
    if (savedTextSize) setLargeText(savedTextSize === "true");
  }, []);

  useEffect(() => {
    localStorage.setItem("highContrast", highContrast);
    document.body.classList.toggle("high-contrast", highContrast);
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem("largeText", largeText);
    document.body.classList.toggle("large-text", largeText);
  }, [largeText]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  /* ================= TEXT TO SPEECH ================= */
  const speak = (text) => {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === "ar" ? "ar-SA" : "en-US";
      utterance.rate = 0.95;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error("Speech error:", error);
    }
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  /* ================= FILTER BOOKINGS ================= */
  const filteredBookings = recentBookings.filter((booking) => {
    const matchesSearch =
      booking.user?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.service?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      booking.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  /* ================= UI CLASSES ================= */
  const cardClass = highContrast
    ? "bg-gray-900 border-2 border-yellow-300"
    : "bg-white shadow-md";

  const buttonClass = `p-2 rounded-lg transition-all ${
    highContrast
      ? "bg-black text-yellow-300 border-2 border-yellow-300 hover:bg-yellow-300 hover:text-black"
      : "hover:bg-gray-100"
  }`;

  const statusColors = {
    confirmed: highContrast
      ? "bg-yellow-300 text-black"
      : "bg-green-100 text-green-600",
    pending: highContrast
      ? "bg-yellow-300 text-black"
      : "bg-yellow-100 text-yellow-600",
    completed: highContrast
      ? "bg-yellow-300 text-black"
      : "bg-blue-100 text-blue-600",
    cancelled: highContrast
      ? "bg-yellow-300 text-black"
      : "bg-red-100 text-red-600",
  };

  const statColors = {
    blue: highContrast ? "text-yellow-300" : "text-blue-600",
    green: highContrast ? "text-yellow-300" : "text-green-600",
    purple: highContrast ? "text-yellow-300" : "text-purple-600",
    yellow: highContrast ? "text-yellow-300" : "text-yellow-600",
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${highContrast ? "bg-black" : "bg-gray-50"}`}
      >
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>
            {language === "ar" ? "جاري تحميل البيانات..." : "Loading data..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div dir={language === "ar" ? "rtl" : "ltr"}>
      {/* Accessibility Controls */}
      <div className="flex justify-end gap-2 mb-6">
        <button
          onClick={() => setHighContrast(!highContrast)}
          className={buttonClass}
          title={
            highContrast ? "Disable high contrast" : "Enable high contrast"
          }
        >
          {highContrast ? <EyeOff size={18} /> : <EyeIcon size={18} />}
        </button>
        <button
          onClick={() => setLargeText(!largeText)}
          className={buttonClass}
          title={largeText ? "Normal text" : "Large text"}
        >
          {largeText ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button onClick={refreshData} className={buttonClass}>
          <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
        </button>
        <button
          onClick={() =>
            speak(language === "ar" ? "لوحة تحكم المدير" : "Admin Dashboard")
          }
          className={buttonClass}
        >
          {isSpeaking ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className={`${largeText ? "text-4xl" : "text-3xl"} font-bold`}>
          {language === "ar" ? "لوحة التحكم" : "Dashboard"}
        </h1>
        <button
          onClick={refreshData}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          <span className="text-sm">
            {language === "ar" ? "تحديث" : "Refresh"}
          </span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div
          className={`${cardClass} rounded-lg p-6 transition-all hover:shadow-lg`}
        >
          <div className="flex items-center justify-between mb-4">
            <Users
              size={32}
              className={`${highContrast ? "text-yellow-300" : "text-blue-500"}`}
            />
            <span
              className={`text-sm flex items-center gap-1 ${stats.usersChange >= 0 ? "text-green-500" : "text-red-500"}`}
            >
              {stats.usersChange >= 0 ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
              {Math.abs(stats.usersChange)}%
            </span>
          </div>
          <p className="text-sm opacity-75 mb-1">
            {language === "ar" ? "إجمالي المستخدمين" : "Total Users"}
          </p>
          <p className={`${largeText ? "text-3xl" : "text-2xl"} font-bold`}>
            {stats.totalUsers.toLocaleString()}
          </p>
          <p className="text-xs opacity-50 mt-2">
            {language === "ar" ? "آخر 30 يوم" : "Last 30 days"}
          </p>
        </div>

        <div
          className={`${cardClass} rounded-lg p-6 transition-all hover:shadow-lg`}
        >
          <div className="flex items-center justify-between mb-4">
            <Compass
              size={32}
              className={`${highContrast ? "text-yellow-300" : "text-green-500"}`}
            />
            <span
              className={`text-sm flex items-center gap-1 ${stats.servicesChange >= 0 ? "text-green-500" : "text-red-500"}`}
            >
              {stats.servicesChange >= 0 ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
              {Math.abs(stats.servicesChange)}%
            </span>
          </div>
          <p className="text-sm opacity-75 mb-1">
            {language === "ar" ? "الخدمات النشطة" : "Active Services"}
          </p>
          <p className={`${largeText ? "text-3xl" : "text-2xl"} font-bold`}>
            {stats.totalServices.toLocaleString()}
          </p>
          <p className="text-xs opacity-50 mt-2">
            {language === "ar" ? "إجمالي الخدمات" : "Total services"}
          </p>
        </div>

        <div
          className={`${cardClass} rounded-lg p-6 transition-all hover:shadow-lg`}
        >
          <div className="flex items-center justify-between mb-4">
            <Calendar
              size={32}
              className={`${highContrast ? "text-yellow-300" : "text-purple-500"}`}
            />
            <span
              className={`text-sm flex items-center gap-1 ${stats.bookingsChange >= 0 ? "text-green-500" : "text-red-500"}`}
            >
              {stats.bookingsChange >= 0 ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
              {Math.abs(stats.bookingsChange)}%
            </span>
          </div>
          <p className="text-sm opacity-75 mb-1">
            {language === "ar" ? "إجمالي الحجوزات" : "Total Bookings"}
          </p>
          <p className={`${largeText ? "text-3xl" : "text-2xl"} font-bold`}>
            {stats.totalBookings.toLocaleString()}
          </p>
          <p className="text-xs opacity-50 mt-2">
            {language === "ar" ? "جميع الحجوزات" : "All bookings"}
          </p>
        </div>

        <div
          className={`${cardClass} rounded-lg p-6 transition-all hover:shadow-lg`}
        >
          <div className="flex items-center justify-between mb-4">
            <DollarSign
              size={32}
              className={`${highContrast ? "text-yellow-300" : "text-yellow-500"}`}
            />
            <span
              className={`text-sm flex items-center gap-1 ${stats.revenueChange >= 0 ? "text-green-500" : "text-red-500"}`}
            >
              {stats.revenueChange >= 0 ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
              {Math.abs(stats.revenueChange)}%
            </span>
          </div>
          <p className="text-sm opacity-75 mb-1">
            {language === "ar" ? "الإيرادات" : "Revenue"}
          </p>
          <p className={`${largeText ? "text-3xl" : "text-2xl"} font-bold`}>
            ${stats.totalRevenue.toLocaleString()}
          </p>
          <p className="text-xs opacity-50 mt-2">
            {language === "ar" ? "هذا الشهر" : "This month"}
          </p>
        </div>
      </div>

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className={`${cardClass} rounded-lg p-6 lg:col-span-2`}>
          <h2 className={`${largeText ? "text-xl" : "text-lg"} font-bold mb-4`}>
            {language === "ar" ? "نظرة عامة" : "Overview"}
          </h2>
          <div className="h-64 flex items-center justify-center border-2 border-dashed rounded-lg border-gray-300">
            <p className="text-gray-500">
              {language === "ar" ? "رسم بياني للحجوزات" : "Bookings Chart"}
            </p>
          </div>
          <div className="flex justify-center gap-6 mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>{language === "ar" ? "حجوزات" : "Bookings"}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>{language === "ar" ? "مستخدمين جدد" : "New Users"}</span>
            </div>
          </div>
        </div>

        <div className={`${cardClass} rounded-lg p-6`}>
          <h2 className={`${largeText ? "text-xl" : "text-lg"} font-bold mb-4`}>
            {language === "ar" ? "إجراءات سريعة" : "Quick Actions"}
          </h2>
          <div className="space-y-3">
            <Link
              href="/admin/users"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Users size={20} className="text-blue-500" />
              <span>
                {language === "ar" ? "إدارة المستخدمين" : "Manage Users"}
              </span>
            </Link>
            <Link
              href="/admin/services"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Compass size={20} className="text-green-500" />
              <span>
                {language === "ar" ? "إدارة الخدمات" : "Manage Services"}
              </span>
            </Link>
            <Link
              href="/admin/bookings"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Calendar size={20} className="text-purple-500" />
              <span>
                {language === "ar" ? "إدارة الحجوزات" : "Manage Bookings"}
              </span>
            </Link>
            <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors">
              <Download size={20} className="text-yellow-500" />
              <span>
                {language === "ar" ? "تصدير التقرير" : "Export Report"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Recent Users */}
      <div className={`${cardClass} rounded-lg p-6 mb-8`}>
        <div className="flex justify-between items-center mb-4">
          <h2 className={`${largeText ? "text-xl" : "text-lg"} font-bold`}>
            {language === "ar" ? "أحدث المستخدمين" : "Recent Users"}
          </h2>
          <Link
            href="/admin/users"
            className="text-blue-600 hover:text-blue-700 text-sm"
          >
            {language === "ar" ? "عرض الكل" : "View All"} →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr
                className={`border-b ${highContrast ? "border-yellow-300" : "border-gray-200"}`}
              >
                <th className="text-left p-3">
                  {language === "ar" ? "الاسم" : "Name"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "البريد الإلكتروني" : "Email"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "تاريخ التسجيل" : "Joined"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "الحالة" : "Status"}
                </th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.map((user) => (
                <tr
                  key={user.id}
                  className={`border-b ${highContrast ? "border-yellow-300" : "border-gray-200"} hover:bg-gray-50 transition`}
                >
                  <td className="p-3 font-medium">{user.name}</td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${user.is_active ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"}`}
                    >
                      {user.is_active
                        ? language === "ar"
                          ? "نشط"
                          : "Active"
                        : language === "ar"
                          ? "غير نشط"
                          : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Bookings with Filters */}
      <div className={`${cardClass} rounded-lg p-6`}>
        <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
          <h2 className={`${largeText ? "text-xl" : "text-lg"} font-bold`}>
            {language === "ar" ? "آخر الحجوزات" : "Recent Bookings"}
          </h2>
          <div className="flex gap-2">
            <div className="relative">
              <Search
                size={16}
                className={`absolute top-1/2 transform -translate-y-1/2 ${language === "ar" ? "right-3" : "left-3"} text-gray-400`}
              />
              <input
                type="text"
                placeholder={language === "ar" ? "بحث..." : "Search..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`pl-8 pr-3 py-1 border rounded-lg text-sm ${highContrast ? "bg-black text-yellow-300 border-yellow-300" : "border-gray-300"}`}
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`px-2 py-1 border rounded-lg text-sm ${highContrast ? "bg-black text-yellow-300 border-yellow-300" : "border-gray-300"}`}
            >
              <option value="all">{language === "ar" ? "الكل" : "All"}</option>
              <option value="confirmed">
                {language === "ar" ? "مؤكد" : "Confirmed"}
              </option>
              <option value="pending">
                {language === "ar" ? "قيد الانتظار" : "Pending"}
              </option>
              <option value="completed">
                {language === "ar" ? "مكتمل" : "Completed"}
              </option>
              <option value="cancelled">
                {language === "ar" ? "ملغي" : "Cancelled"}
              </option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr
                className={`border-b ${highContrast ? "border-yellow-300" : "border-gray-200"}`}
              >
                <th className="text-left p-3">
                  {language === "ar" ? "المستخدم" : "User"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "الخدمة" : "Service"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "التاريخ" : "Date"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "الحالة" : "Status"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "الإجراءات" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking) => (
                <tr
                  key={booking.id}
                  className={`border-b ${highContrast ? "border-yellow-300" : "border-gray-200"} hover:bg-gray-50 transition`}
                >
                  <td className="p-3 font-medium">{booking.user}</td>
                  <td className="p-3">{booking.service}</td>
                  <td className="p-3">
                    {new Date(booking.date).toLocaleDateString()}
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${statusColors[booking.status.toLowerCase()] || statusColors.pending}`}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title={
                          language === "ar" ? "عرض التفاصيل" : "View details"
                        }
                      >
                        <Eye size={16} />
                      </button>
                      {booking.status === "Pending" && (
                        <>
                          <button
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                            title={language === "ar" ? "تأكيد" : "Confirm"}
                          >
                            <CheckCircle size={16} />
                          </button>
                          <button
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title={language === "ar" ? "إلغاء" : "Cancel"}
                          >
                            <XCircle size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredBookings.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <AlertCircle size={48} className="mx-auto mb-2 opacity-50" />
            <p>
              {language === "ar"
                ? "لا توجد حجوزات مطابقة"
                : "No matching bookings"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
