"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Download,
  User,
  Clock,
  MapPin,
  Phone,
  Mail,
  X,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Eye as EyeIcon,
  EyeOff,
  Sun,
  Moon,
} from "lucide-react";
import api from "@/lib/api";

export default function BookingsPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBookings, setTotalBookings] = useState(0);
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    confirmed: 0,
    pending: 0,
    completed: 0,
    cancelled: 0,
  });

  // Modal states
  const [showViewModal, setShowViewModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Accessibility settings
  const [language, setLanguage] = useState("en");
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // API URL
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://smart-assistant-production.up.railway.app";

  /* ================= LOAD BOOKINGS FROM API ================= */
  const loadBookings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (serviceFilter !== "all") params.append("service", serviceFilter);
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (dateFilter) params.append("date", dateFilter);
      params.append("page", currentPage);

      const response = await api.get(`/admin/bookings?${params.toString()}`);

      if (response.data) {
        setBookings(response.data.data);
        setFilteredBookings(response.data.data);
        setTotalPages(response.data.last_page || 1);
        setTotalBookings(response.data.total || 0);
      }
    } catch (error) {
      console.error("Error loading bookings:", error);
      if (error.response?.status === 401) {
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  /* ================= LOAD SERVICES FOR FILTER ================= */
  const loadServices = async () => {
    try {
      const response = await api.get("/services");
      if (response.data) {
        const servicesData = response.data.data || response.data;
        setServices(servicesData);
      }
    } catch (error) {
      console.error("Error loading services:", error);
    }
  };

  /* ================= LOAD STATISTICS ================= */
  const loadStats = async () => {
    try {
      const response = await api.get("/admin/bookings/stats");
      if (response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Error loading stats:", error);
      // Fallback stats
      setStats({
        total: 0,
        confirmed: 0,
        pending: 0,
        completed: 0,
        cancelled: 0,
      });
    }
  };

  /* ================= UPDATE BOOKING STATUS ================= */
  const updateBookingStatus = async (bookingId, status) => {
    try {
      const response = await api.patch(`/admin/bookings/${bookingId}/status`, {
        status,
      });

      if (response.data) {
        await loadBookings();
        await loadStats();
        setShowConfirmModal(false);
        setShowCancelModal(false);
        showNotification("success", `Booking ${status} successfully`);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      showNotification("error", "Failed to update booking status");
    }
  };

  /* ================= DELETE BOOKING ================= */
  const deleteBooking = async (bookingId) => {
    try {
      await api.delete(`/admin/bookings/${bookingId}`);
      await loadBookings();
      await loadStats();
      showNotification("success", "Booking deleted successfully");
    } catch (error) {
      console.error("Error deleting booking:", error);
      showNotification("error", "Failed to delete booking");
    }
  };

  /* ================= HELPER FUNCTIONS ================= */
  const showNotification = (type, message) => {
    alert(message); // Can be replaced with toast notification
  };

  const openViewModal = (booking) => {
    setSelectedBooking(booking);
    setShowViewModal(true);
  };

  const openConfirmModal = (booking) => {
    setSelectedBooking(booking);
    setShowConfirmModal(true);
  };

  const openCancelModal = (booking) => {
    setSelectedBooking(booking);
    setShowCancelModal(true);
  };

  const getStatusColor = (status) => {
    const colors = {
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
    return colors[status.toLowerCase()] || colors.pending;
  };

  const getStatusText = (status) => {
    const statusMap = {
      confirmed: language === "ar" ? "مؤكد" : "Confirmed",
      pending: language === "ar" ? "قيد الانتظار" : "Pending",
      completed: language === "ar" ? "مكتمل" : "Completed",
      cancelled: language === "ar" ? "ملغي" : "Cancelled",
    };
    return statusMap[status.toLowerCase()] || status;
  };

  /* ================= LOAD DATA ON MOUNT ================= */
  useEffect(() => {
    const savedLang = localStorage.getItem("assistantLang");
    const savedContrast = localStorage.getItem("highContrast");
    const savedTextSize = localStorage.getItem("largeText");

    if (savedLang) setLanguage(savedLang);
    if (savedContrast) setHighContrast(savedContrast === "true");
    if (savedTextSize) setLargeText(savedTextSize === "true");

    loadBookings();
    loadServices();
    loadStats();
  }, [currentPage, searchTerm, serviceFilter, statusFilter, dateFilter]);

  /* ================= TEXT TO SPEECH ================= */
  const speak = (text) => {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === "ar" ? "ar-SA" : "en-US";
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

  /* ================= UI CLASSES ================= */
  const buttonClass = `p-2 rounded-lg transition-all ${
    highContrast
      ? "bg-black text-yellow-300 border-2 border-yellow-300 hover:bg-yellow-300 hover:text-black"
      : "hover:bg-gray-100"
  }`;

  const cardClass = highContrast
    ? "bg-gray-900 border-2 border-yellow-300"
    : "bg-white shadow-md";

  const inputClass = `w-full p-2 border rounded-lg ${
    highContrast
      ? "bg-black text-yellow-300 border-yellow-300"
      : "border-gray-300 focus:border-blue-500"
  } focus:outline-none focus:ring-2 focus:ring-blue-500`;

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${highContrast ? "bg-black" : "bg-gray-50"}`}
      >
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>
            {language === "ar"
              ? "جاري تحميل الحجوزات..."
              : "Loading bookings..."}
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
        >
          {highContrast ? <EyeOff size={18} /> : <EyeIcon size={18} />}
        </button>
        <button
          onClick={() => setLargeText(!largeText)}
          className={buttonClass}
        >
          {largeText ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button onClick={loadBookings} className={buttonClass}>
          <RefreshCw size={18} />
        </button>
        <button
          onClick={() =>
            speak(
              language === "ar"
                ? "صفحة إدارة الحجوزات"
                : "Bookings Management Page",
            )
          }
          className={buttonClass}
        >
          {isSpeaking ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className={`${largeText ? "text-4xl" : "text-3xl"} font-bold`}>
            {language === "ar" ? "إدارة الحجوزات" : "Bookings Management"}
          </h1>
          <p className="text-sm opacity-75 mt-1">
            {language === "ar"
              ? `إجمالي ${totalBookings} حجز`
              : `Total ${totalBookings} bookings`}
          </p>
        </div>
        <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2">
          <Download size={18} />
          <span>{language === "ar" ? "تصدير" : "Export"}</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <Calendar size={24} className="mx-auto mb-2 text-blue-500" />
          <p className="text-2xl font-bold">{stats.total || totalBookings}</p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "الإجمالي" : "Total"}
          </p>
        </div>
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <CheckCircle size={24} className="mx-auto mb-2 text-green-500" />
          <p className="text-2xl font-bold text-green-600">
            {stats.confirmed || 0}
          </p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "مؤكد" : "Confirmed"}
          </p>
        </div>
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <Clock size={24} className="mx-auto mb-2 text-yellow-500" />
          <p className="text-2xl font-bold text-yellow-600">
            {stats.pending || 0}
          </p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "قيد الانتظار" : "Pending"}
          </p>
        </div>
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <CheckCircle size={24} className="mx-auto mb-2 text-blue-500" />
          <p className="text-2xl font-bold text-blue-600">
            {stats.completed || 0}
          </p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "مكتمل" : "Completed"}
          </p>
        </div>
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <XCircle size={24} className="mx-auto mb-2 text-red-500" />
          <p className="text-2xl font-bold text-red-600">
            {stats.cancelled || 0}
          </p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "ملغي" : "Cancelled"}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className={`${cardClass} p-4 rounded-lg mb-6`}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search
              size={18}
              className={`absolute ${language === "ar" ? "right-3" : "left-3"} top-1/2 transform -translate-y-1/2 text-gray-400`}
            />
            <input
              type="text"
              placeholder={
                language === "ar"
                  ? "بحث عن مستخدم أو خدمة..."
                  : "Search user or service..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`${inputClass} ${language === "ar" ? "pr-10" : "pl-10"}`}
            />
          </div>
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className={inputClass}
          >
            <option value="all">
              {language === "ar" ? "جميع الخدمات" : "All Services"}
            </option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {language === "ar" ? service.name_ar : service.name_en}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={inputClass}
          >
            <option value="all">
              {language === "ar" ? "جميع الحالات" : "All Status"}
            </option>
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
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {/* Bookings Table */}
      <div className={`${cardClass} rounded-lg shadow overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className={`${highContrast ? "bg-gray-800" : "bg-gray-50"}`}>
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
                  {language === "ar" ? "الوقت" : "Time"}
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
              {bookings.map((booking) => (
                <tr
                  key={booking.id}
                  className={`border-b ${highContrast ? "border-yellow-300" : "border-gray-200"} hover:bg-gray-50 transition`}
                >
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold">
                        {booking.user?.charAt(0) || "U"}
                      </div>
                      <span className="font-medium">{booking.user}</span>
                    </div>
                  </td>
                  <td className="p-3">{booking.service}</td>
                  <td className="p-3">{booking.date}</td>
                  <td className="p-3">{booking.time || "10:00 AM"}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${getStatusColor(booking.status)}`}
                    >
                      {getStatusText(booking.status)}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openViewModal(booking)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title={
                          language === "ar" ? "عرض التفاصيل" : "View details"
                        }
                      >
                        <Eye size={16} />
                      </button>
                      {booking.status !== "confirmed" &&
                        booking.status !== "cancelled" && (
                          <button
                            onClick={() => openConfirmModal(booking)}
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                            title={language === "ar" ? "تأكيد" : "Confirm"}
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                      {booking.status !== "cancelled" &&
                        booking.status !== "completed" && (
                          <button
                            onClick={() => openCancelModal(booking)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title={language === "ar" ? "إلغاء" : "Cancel"}
                          >
                            <XCircle size={16} />
                          </button>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {bookings.length === 0 && (
          <div className="text-center py-12">
            <Calendar size={48} className="mx-auto mb-2 opacity-50" />
            <p>{language === "ar" ? "لا توجد حجوزات" : "No bookings found"}</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4">
          <p className="text-sm opacity-75">
            {language === "ar"
              ? `صفحة ${currentPage} من ${totalPages}`
              : `Page ${currentPage} of ${totalPages}`}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 border rounded-lg ${currentPage === 1 ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"} ${highContrast ? "border-yellow-300" : "border-gray-300"}`}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 border rounded-lg ${currentPage === totalPages ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"} ${highContrast ? "border-yellow-300" : "border-gray-300"}`}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* View Booking Modal */}
      {showViewModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div
            className={`${cardClass} rounded-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto`}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className={`${largeText ? "text-2xl" : "text-xl"} font-bold`}>
                {language === "ar" ? "تفاصيل الحجز" : "Booking Details"}
              </h2>
              <button
                onClick={() => setShowViewModal(false)}
                className={buttonClass}
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "المستخدم" : "User"}
                  </p>
                  <p className="font-semibold">{selectedBooking.user}</p>
                </div>
                <div>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "الخدمة" : "Service"}
                  </p>
                  <p className="font-semibold">{selectedBooking.service}</p>
                </div>
                <div>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "التاريخ" : "Date"}
                  </p>
                  <p className="font-semibold">{selectedBooking.date}</p>
                </div>
                <div>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "الوقت" : "Time"}
                  </p>
                  <p className="font-semibold">
                    {selectedBooking.time || "10:00 AM"}
                  </p>
                </div>
                <div>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "الحالة" : "Status"}
                  </p>
                  <p>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${getStatusColor(selectedBooking.status)}`}
                    >
                      {getStatusText(selectedBooking.status)}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "تاريخ الإنشاء" : "Created At"}
                  </p>
                  <p className="font-semibold">
                    {new Date().toLocaleDateString()}
                  </p>
                </div>
              </div>

              {selectedBooking.notes && (
                <div>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "ملاحظات" : "Notes"}
                  </p>
                  <p className="text-sm">{selectedBooking.notes}</p>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowViewModal(false)}
                className={`${buttonClass} flex-1`}
              >
                {language === "ar" ? "إغلاق" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Booking Modal */}
      {showConfirmModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div
            className={`${cardClass} rounded-2xl w-full max-w-md p-6 text-center`}
          >
            <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
            <h2
              className={`${largeText ? "text-2xl" : "text-xl"} font-bold mb-2`}
            >
              {language === "ar" ? "تأكيد الحجز" : "Confirm Booking"}
            </h2>
            <p className="mb-6">
              {language === "ar"
                ? `هل أنت متأكد من تأكيد حجز "${selectedBooking.service}" للمستخدم ${selectedBooking.user}؟`
                : `Are you sure you want to confirm booking "${selectedBooking.service}" for ${selectedBooking.user}?`}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className={`${buttonClass} flex-1`}
              >
                {language === "ar" ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={() =>
                  updateBookingStatus(selectedBooking.id, "confirmed")
                }
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                {language === "ar" ? "تأكيد" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Booking Modal */}
      {showCancelModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div
            className={`${cardClass} rounded-2xl w-full max-w-md p-6 text-center`}
          >
            <XCircle size={48} className="text-red-500 mx-auto mb-4" />
            <h2
              className={`${largeText ? "text-2xl" : "text-xl"} font-bold mb-2`}
            >
              {language === "ar" ? "إلغاء الحجز" : "Cancel Booking"}
            </h2>
            <p className="mb-6">
              {language === "ar"
                ? `هل أنت متأكد من إلغاء حجز "${selectedBooking.service}" للمستخدم ${selectedBooking.user}؟`
                : `Are you sure you want to cancel booking "${selectedBooking.service}" for ${selectedBooking.user}?`}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCancelModal(false)}
                className={`${buttonClass} flex-1`}
              >
                {language === "ar" ? "رجوع" : "Back"}
              </button>
              <button
                onClick={() =>
                  updateBookingStatus(selectedBooking.id, "cancelled")
                }
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                {language === "ar" ? "إلغاء" : "Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
