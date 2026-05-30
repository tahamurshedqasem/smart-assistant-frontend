"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Compass,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign,
  Calendar,
  Users,
  Tag,
  Image as ImageIcon,
  Globe,
  MapPin,
  Clock,
  Star,
  Award,
  Eye as EyeIcon,
  EyeOff,
  Sun,
  Moon,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from "lucide-react";
import api from "@/lib/api";

export default function AdminServicesPage() {
  const router = useRouter();

  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalServices, setTotalServices] = useState(0);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    totalBookings: 0,
  });

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [formData, setFormData] = useState({
    name_ar: "",
    name_en: "",
    description_ar: "",
    description_en: "",
    category_id: "",
    location: "",
    price: "",
    duration: "",
    image: null,
    image_preview: "",
    is_active: true,
  });

  // Accessibility settings
  const [language, setLanguage] = useState("en");
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Load services from API
  const loadServices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (categoryFilter !== "all") params.append("category", categoryFilter);
      if (statusFilter !== "all") params.append("status", statusFilter);
      params.append("page", currentPage);

      const response = await api.get(`/admin/services?${params.toString()}`);

      if (response.data) {
        setServices(response.data.data);
        setFilteredServices(response.data.data);
        setTotalPages(response.data.last_page || 1);
        setTotalServices(response.data.total || 0);
      }
    } catch (error) {
      console.error("Error loading services:", error);
      if (error.response?.status === 401) {
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  // Load categories
  const loadCategories = async () => {
    try {
      const response = await api.get("/categories");
      if (response.data) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error("Error loading categories:", error);
    }
  };

  // Load statistics
  const loadStats = async () => {
    try {
      const response = await api.get("/admin/services/stats");
      if (response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Error loading stats:", error);
      setStats({
        total: 0,
        active: 0,
        totalBookings: 0,
      });
    }
  };

  // Create service
  const createService = async () => {
    try {
      const data = new FormData();
      data.append("name_ar", formData.name_ar);
      data.append("name_en", formData.name_en);
      data.append("description_ar", formData.description_ar);
      data.append("description_en", formData.description_en);
      data.append("category_id", formData.category_id);
      data.append("location", formData.location);
      data.append("price", formData.price);
      data.append("duration", formData.duration);
        data.append("is_active", formData.is_active ? 1 : 0);
      if (formData.image) {
        data.append("image", formData.image);
      }

      const response = await api.post("/admin/services", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data) {
        await loadServices();
        await loadStats();
        setShowAddModal(false);
        resetForm();
        showNotification("success", "Service created successfully");
      }
    } catch (error) {
      console.error("Error creating service:", error);
      showNotification("error", "Failed to create service");
    }
  };

  // Update service
  const updateService = async () => {
    try {
      const data = new FormData();
      data.append("_method", "PUT");
      data.append("name_ar", formData.name_ar);
      data.append("name_en", formData.name_en);
      data.append("description_ar", formData.description_ar);
      data.append("description_en", formData.description_en);
      data.append("category_id", formData.category_id);
      data.append("location", formData.location);
      data.append("price", formData.price);
      data.append("duration", formData.duration);
        data.append("is_active", formData.is_active ? 1 : 0);
      if (formData.image && typeof formData.image !== "string") {
        data.append("image", formData.image);
      }

      const response = await api.post(
        `/admin/services/${selectedService.id}`,
        data,
      );

      if (response.data) {
        await loadServices();
        await loadStats();
        setShowEditModal(false);
        resetForm();
        showNotification("success", "Service updated successfully");
      }
    } catch (error) {
      console.error("Error updating service:", error);
      showNotification("error", "Failed to update service");
    }
  };

  // Delete service
  const deleteService = async () => {
    try {
      await api.delete(`/admin/services/${selectedService.id}`);
      await loadServices();
      await loadStats();
      setShowDeleteModal(false);
      showNotification("success", "Service deleted successfully");
    } catch (error) {
      console.error("Error deleting service:", error);
      showNotification("error", "Failed to delete service");
    }
  };

  // Toggle service status
  const toggleServiceStatus = async (serviceId, currentStatus) => {
    const newStatus = currentStatus === 1 ? 0 : 1;
    try {
      await api.patch(`/admin/services/${serviceId}/status`, {
        is_active: newStatus,
      });
      await loadServices();
      await loadStats();
      showNotification(
        "success",
        `Service ${newStatus === 1 ? "activated" : "deactivated"}`,
      );
    } catch (error) {
      console.error("Error toggling status:", error);
      showNotification("error", "Failed to update status");
    }
  };

  // Helper functions
  const showNotification = (type, message) => {
    alert(message); // Can be replaced with toast notification
  };

  const resetForm = () => {
    setFormData({
      name_ar: "",
      name_en: "",
      description_ar: "",
      description_en: "",
      category_id: "",
      location: "",
      price: "",
      duration: "",
      image: null,
      image_preview: "",
      is_active: true,
    });
  };

  const openEditModal = (service) => {
    setSelectedService(service);
    setFormData({
      name_ar: service.name_ar,
      name_en: service.name_en,
      description_ar: service.description_ar,
      description_en: service.description_en,
      category_id: service.category_id,
      location: service.location,
      price: service.price,
      duration: service.duration || "",
      image: service.image,
      image_preview: service.image,
      is_active: service.is_active === 1,
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (service) => {
    setSelectedService(service);
    setShowDeleteModal(true);
  };

  const openViewModal = (service) => {
    setSelectedService(service);
    setShowViewModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        image: file,
        image_preview: URL.createObjectURL(file),
      });
    }
  };

  // Load data on mount
  useEffect(() => {
    const savedLang = localStorage.getItem("assistantLang");
    const savedContrast = localStorage.getItem("highContrast");
    const savedTextSize = localStorage.getItem("largeText");

    if (savedLang) setLanguage(savedLang);
    if (savedContrast) setHighContrast(savedContrast === "true");
    if (savedTextSize) setLargeText(savedTextSize === "true");

    loadServices();
    loadCategories();
    loadStats();
  }, [currentPage, searchTerm, categoryFilter, statusFilter]);

  // Text to speech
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

  // UI Classes
  const buttonClass = `p-2 rounded-lg transition-all ${
    highContrast
      ? "bg-black text-yellow-300 border-2 border-yellow-300 hover:bg-yellow-300 hover:text-black"
      : "hover:bg-gray-100"
  }`;

  const cardClass = highContrast
    ? "bg-gray-900 border-2 border-yellow-300"
    : "bg-white shadow-md";

  const inputClass = `w-full p-3 rounded-lg border-2 ${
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
              ? "جاري تحميل الخدمات..."
              : "Loading services..."}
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
        <button
          onClick={() =>
            speak(
              language === "ar"
                ? "صفحة إدارة الخدمات"
                : "Services Management Page",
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
            {language === "ar" ? "إدارة الخدمات" : "Services Management"}
          </h1>
          <p className="text-sm opacity-75 mt-1">
            {language === "ar"
              ? `إجمالي ${totalServices} خدمة`
              : `Total ${totalServices} services`}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadServices} className={buttonClass}>
            <RefreshCw size={18} />
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus size={18} />
            <span>{language === "ar" ? "إضافة خدمة" : "Add Service"}</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <Compass size={24} className="mx-auto mb-2 text-blue-500" />
          <p className="text-2xl font-bold">{stats.total || totalServices}</p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "إجمالي الخدمات" : "Total Services"}
          </p>
        </div>
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <CheckCircle size={24} className="mx-auto mb-2 text-green-500" />
          <p className="text-2xl font-bold text-green-600">
            {stats.active || 0}
          </p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "خدمات نشطة" : "Active Services"}
          </p>
        </div>
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <Calendar size={24} className="mx-auto mb-2 text-purple-500" />
          <p className="text-2xl font-bold text-purple-600">
            {stats.totalBookings || 0}
          </p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "إجمالي الحجوزات" : "Total Bookings"}
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search
            size={18}
            className={`absolute ${language === "ar" ? "right-3" : "left-3"} top-1/2 transform -translate-y-1/2 text-gray-400`}
          />
          <input
            type="text"
            placeholder={
              language === "ar" ? "بحث عن خدمة..." : "Search services..."
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full ${language === "ar" ? "pr-10" : "pl-10"} p-2 border rounded-lg ${highContrast ? "bg-black text-yellow-300 border-yellow-300" : "border-gray-300"}`}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={`px-3 py-2 border rounded-lg ${highContrast ? "bg-black text-yellow-300 border-yellow-300" : "border-gray-300"}`}
        >
          <option value="all">
            {language === "ar" ? "جميع التصنيفات" : "All Categories"}
          </option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {language === "ar" ? cat.name_ar : cat.name_en}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`px-3 py-2 border rounded-lg ${highContrast ? "bg-black text-yellow-300 border-yellow-300" : "border-gray-300"}`}
        >
          <option value="all">
            {language === "ar" ? "جميع الحالات" : "All Status"}
          </option>
          <option value="active">{language === "ar" ? "نشط" : "Active"}</option>
          <option value="inactive">
            {language === "ar" ? "غير نشط" : "Inactive"}
          </option>
        </select>
      </div>

      {/* Services Table */}
      <div className={`${cardClass} rounded-lg shadow overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className={`${highContrast ? "bg-gray-800" : "bg-gray-50"}`}>
              <tr
                className={`border-b ${highContrast ? "border-yellow-300" : "border-gray-200"}`}
              >
                <th className="text-left p-3">
                  {language === "ar" ? "الخدمة" : "Service"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "التصنيف" : "Category"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "السعر" : "Price"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "الموقع" : "Location"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "الحجوزات" : "Bookings"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "التقييم" : "Rating"}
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
              {services.map((service) => (
                <tr
                  key={service.id}
                  className={`border-b ${highContrast ? "border-yellow-300" : "border-gray-200"} hover:bg-gray-50 transition`}
                >
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {service.image && (
                        <img
                          src={service.image}
                          alt={service.name_en}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                      )}
                      <span className="font-medium">
                        {language === "ar" ? service.name_ar : service.name_en}
                      </span>
                    </div>
                  </td>
                  <td className="p-3">
                    {language === "ar"
                      ? service.category?.name_ar
                      : service.category?.name_en}
                  </td>
                  <td className="p-3">${service.price || 0}</td>
                  <td className="p-3">{service.location}</td>
                  <td className="p-3">{service.bookings_count || 0}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-1">
                      <Star
                        size={14}
                        className="text-yellow-500 fill-current"
                      />
                      <span>{service.rating || 0}</span>
                    </div>
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        service.is_active
                          ? highContrast
                            ? "bg-yellow-300 text-black"
                            : "bg-green-100 text-green-600"
                          : highContrast
                            ? "bg-yellow-300 text-black"
                            : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {service.is_active
                        ? language === "ar"
                          ? "نشط"
                          : "Active"
                        : language === "ar"
                          ? "غير نشط"
                          : "Inactive"}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openViewModal(service)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title={language === "ar" ? "عرض" : "View"}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => openEditModal(service)}
                        className="p-1 text-green-600 hover:bg-green-50 rounded"
                        title={language === "ar" ? "تعديل" : "Edit"}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() =>
                          toggleServiceStatus(service.id, service.is_active)
                        }
                        className="p-1 text-yellow-600 hover:bg-yellow-50 rounded"
                        title={
                          service.is_active
                            ? language === "ar"
                              ? "تعطيل"
                              : "Disable"
                            : language === "ar"
                              ? "تفعيل"
                              : "Enable"
                        }
                      >
                        {service.is_active ? (
                          <EyeOff size={16} />
                        ) : (
                          <EyeIcon size={16} />
                        )}
                      </button>
                      <button
                        onClick={() => openDeleteModal(service)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                        title={language === "ar" ? "حذف" : "Delete"}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {services.length === 0 && (
          <div className="text-center py-12">
            <Compass size={48} className="mx-auto mb-2 opacity-50" />
            <p>{language === "ar" ? "لا توجد خدمات" : "No services found"}</p>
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

      {/* Add/Edit Service Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div
            className={`${cardClass} rounded-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto`}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className={`${largeText ? "text-2xl" : "text-xl"} font-bold`}>
                {showAddModal
                  ? language === "ar"
                    ? "إضافة خدمة جديدة"
                    : "Add New Service"
                  : language === "ar"
                    ? "تعديل الخدمة"
                    : "Edit Service"}
              </h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                  resetForm();
                }}
                className={buttonClass}
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {language === "ar" ? "الاسم (عربي)" : "Name (Arabic)"}
                  </label>
                  <input
                    type="text"
                    value={formData.name_ar}
                    onChange={(e) =>
                      setFormData({ ...formData, name_ar: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {language === "ar" ? "الاسم (إنجليزي)" : "Name (English)"}
                  </label>
                  <input
                    type="text"
                    value={formData.name_en}
                    onChange={(e) =>
                      setFormData({ ...formData, name_en: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {language === "ar" ? "التصنيف" : "Category"}
                  </label>
                  <select
                    value={formData.category_id}
                    onChange={(e) =>
                      setFormData({ ...formData, category_id: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="">
                      {language === "ar" ? "اختر التصنيف" : "Select Category"}
                    </option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {language === "ar" ? cat.name_ar : cat.name_en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {language === "ar" ? "الموقع" : "Location"}
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {language === "ar" ? "السعر ($)" : "Price ($)"}
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {language === "ar" ? "المدة" : "Duration"}
                  </label>
                  <input
                    type="text"
                    value={formData.duration}
                    placeholder={
                      language === "ar" ? "مثال: 4-8 أسابيع" : "e.g., 4-8 weeks"
                    }
                    onChange={(e) =>
                      setFormData({ ...formData, duration: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {language === "ar" ? "الوصف (عربي)" : "Description (Arabic)"}
                </label>
                <textarea
                  rows="3"
                  value={formData.description_ar}
                  onChange={(e) =>
                    setFormData({ ...formData, description_ar: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {language === "ar"
                    ? "الوصف (إنجليزي)"
                    : "Description (English)"}
                </label>
                <textarea
                  rows="3"
                  value={formData.description_en}
                  onChange={(e) =>
                    setFormData({ ...formData, description_en: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {language === "ar" ? "الصورة" : "Image"}
                </label>
                <div className="flex gap-4 items-start">
                  {formData.image_preview && (
                    <img
                      src={formData.image_preview}
                      alt="Preview"
                      className="w-24 h-24 rounded-lg object-cover"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) =>
                    setFormData({ ...formData, is_active: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                <label htmlFor="is_active">
                  {language === "ar" ? "نشط" : "Active"}
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                  resetForm();
                }}
                className={`${buttonClass} flex-1`}
              >
                {language === "ar" ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={showAddModal ? createService : updateService}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {showAddModal
                  ? language === "ar"
                    ? "إضافة"
                    : "Add"
                  : language === "ar"
                    ? "حفظ"
                    : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Service Modal */}
      {showViewModal && selectedService && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className={`${cardClass} rounded-2xl w-full max-w-2xl p-6`}>
            <div className="flex justify-between items-center mb-4">
              <h2 className={`${largeText ? "text-2xl" : "text-xl"} font-bold`}>
                {language === "ar" ? "تفاصيل الخدمة" : "Service Details"}
              </h2>
              <button
                onClick={() => setShowViewModal(false)}
                className={buttonClass}
              >
                ✕
              </button>
            </div>

            {selectedService.image && (
              <div className="mb-4">
                <img
                  src={selectedService.image}
                  alt={selectedService.name_en}
                  className="w-full h-64 rounded-lg object-cover"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm opacity-75">
                  {language === "ar" ? "الاسم (عربي)" : "Name (Arabic)"}
                </p>
                <p className="font-medium">{selectedService.name_ar}</p>
              </div>
              <div>
                <p className="text-sm opacity-75">
                  {language === "ar" ? "الاسم (إنجليزي)" : "Name (English)"}
                </p>
                <p className="font-medium">{selectedService.name_en}</p>
              </div>
              <div>
                <p className="text-sm opacity-75">
                  {language === "ar" ? "التصنيف" : "Category"}
                </p>
                <p className="font-medium">
                  {language === "ar"
                    ? selectedService.category?.name_ar
                    : selectedService.category?.name_en}
                </p>
              </div>
              <div>
                <p className="text-sm opacity-75">
                  {language === "ar" ? "الموقع" : "Location"}
                </p>
                <p className="font-medium">{selectedService.location}</p>
              </div>
              <div>
                <p className="text-sm opacity-75">
                  {language === "ar" ? "السعر" : "Price"}
                </p>
                <p className="font-medium">${selectedService.price}</p>
              </div>
              <div>
                <p className="text-sm opacity-75">
                  {language === "ar" ? "المدة" : "Duration"}
                </p>
                <p className="font-medium">{selectedService.duration || "-"}</p>
              </div>
              <div>
                <p className="text-sm opacity-75">
                  {language === "ar" ? "التقييم" : "Rating"}
                </p>
                <p className="font-medium">{selectedService.rating || 0} ⭐</p>
              </div>
              <div>
                <p className="text-sm opacity-75">
                  {language === "ar" ? "الحالة" : "Status"}
                </p>
                <p>
                  {selectedService.is_active
                    ? language === "ar"
                      ? "نشط"
                      : "Active"
                    : language === "ar"
                      ? "غير نشط"
                      : "Inactive"}
                </p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm opacity-75">
                  {language === "ar" ? "الوصف (عربي)" : "Description (Arabic)"}
                </p>
                <p className="text-sm">
                  {selectedService.description_ar || "-"}
                </p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm opacity-75">
                  {language === "ar"
                    ? "الوصف (إنجليزي)"
                    : "Description (English)"}
                </p>
                <p className="text-sm">
                  {selectedService.description_en || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedService && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div
            className={`${cardClass} rounded-2xl w-full max-w-md p-6 text-center`}
          >
            <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
            <h2
              className={`${largeText ? "text-2xl" : "text-xl"} font-bold mb-2`}
            >
              {language === "ar" ? "تأكيد الحذف" : "Confirm Delete"}
            </h2>
            <p className="mb-6">
              {language === "ar"
                ? `هل أنت متأكد من حذف الخدمة "${selectedService.name_ar}"؟`
                : `Are you sure you want to delete "${selectedService.name_en}"?`}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className={`${buttonClass} flex-1`}
              >
                {language === "ar" ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={deleteService}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                {language === "ar" ? "حذف" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
