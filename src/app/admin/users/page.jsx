"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  UserPlus,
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
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  UserCheck,
  UserX,
  Lock,
  Unlock,
  MoreVertical,
  Download,
  Upload,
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

export default function UsersPage() {
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    admins: 0,
  });

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    location: "",
    role: "user",
  });

  // Accessibility settings
  const [language, setLanguage] = useState("en");
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Load users from API
  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (roleFilter !== "all") params.append("role", roleFilter);
      if (statusFilter !== "all") params.append("status", statusFilter);
      params.append("page", currentPage);

      const response = await api.get(`/admin/users?${params.toString()}`);

      if (response.data) {
        setUsers(response.data.data);
        setFilteredUsers(response.data.data);
        setTotalPages(response.data.last_page || 1);
        setTotalUsers(response.data.total || 0);
      }
    } catch (error) {
      console.error("Error loading users:", error);
      if (error.response?.status === 401) {
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  // Load statistics
  const loadStats = async () => {
    try {
      const response = await api.get("/admin/users/stats");
      if (response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Error loading stats:", error);
      // Fallback stats
      setStats({
        total: 0,
        active: 0,
        inactive: 0,
        admins: 0,
      });
    }
  };

  // Create user
  const createUser = async () => {
    try {
      const response = await api.post("/admin/users", formData);
      if (response.data) {
        await loadUsers();
        await loadStats();
        setShowAddModal(false);
        resetForm();
        showNotification("success", "User created successfully");
      }
    } catch (error) {
      console.error("Error creating user:", error);
      showNotification("error", "Failed to create user");
    }
  };

  // Update user
  const updateUser = async () => {
    try {
      const response = await api.put(
        `/admin/users/${selectedUser.id}`,
        formData,
      );
      if (response.data) {
        await loadUsers();
        await loadStats();
        setShowEditModal(false);
        resetForm();
        showNotification("success", "User updated successfully");
      }
    } catch (error) {
      console.error("Error updating user:", error);
      showNotification("error", "Failed to update user");
    }
  };

  // Delete user
  const deleteUser = async () => {
    try {
      await api.delete(`/admin/users/${selectedUser.id}`);
      await loadUsers();
      await loadStats();
      setShowDeleteModal(false);
      showNotification("success", "User deleted successfully");
    } catch (error) {
      console.error("Error deleting user:", error);
      showNotification("error", "Failed to delete user");
    }
  };

  // Toggle user status (activate/suspend)
  const toggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    try {
      await api.patch(`/admin/users/${userId}/status`, { status: newStatus });
      await loadUsers();
      await loadStats();
      showNotification(
        "success",
        `User ${newStatus === "active" ? "activated" : "suspended"}`,
      );
    } catch (error) {
      console.error("Error toggling status:", error);
      showNotification("error", "Failed to update status");
    }
  };

  // Helper functions
  const showNotification = (type, message) => {
    alert(message); // Simple notification, can be replaced with toast
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      phone: "",
      location: "",
      role: "user",
    });
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: "",
      phone: user.phone || "",
      location: user.location || "",
      role: user.role,
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const openViewModal = (user) => {
    setSelectedUser(user);
    setShowViewModal(true);
  };

  // Load data on mount and when filters change
  useEffect(() => {
    const savedLang = localStorage.getItem("assistantLang");
    const savedContrast = localStorage.getItem("highContrast");
    const savedTextSize = localStorage.getItem("largeText");

    if (savedLang) setLanguage(savedLang);
    if (savedContrast) setHighContrast(savedContrast === "true");
    if (savedTextSize) setLargeText(savedTextSize === "true");

    loadUsers();
    loadStats();
  }, [currentPage, searchTerm, roleFilter, statusFilter]);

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

  const statusColors = {
    active: highContrast
      ? "bg-yellow-300 text-black"
      : "bg-green-100 text-green-600",
    inactive: highContrast
      ? "bg-yellow-300 text-black"
      : "bg-gray-100 text-gray-600",
    pending: highContrast
      ? "bg-yellow-300 text-black"
      : "bg-yellow-100 text-yellow-600",
  };

  const roleColors = {
    admin: highContrast
      ? "bg-yellow-300 text-black"
      : "bg-purple-100 text-purple-600",
    user: highContrast
      ? "bg-yellow-300 text-black"
      : "bg-blue-100 text-blue-600",
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${highContrast ? "bg-black" : "bg-gray-50"}`}
      >
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>
            {language === "ar"
              ? "جاري تحميل المستخدمين..."
              : "Loading users..."}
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
                ? "صفحة إدارة المستخدمين"
                : "Users Management Page",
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
            {language === "ar" ? "إدارة المستخدمين" : "Users Management"}
          </h1>
          <p className="text-sm opacity-75 mt-1">
            {language === "ar"
              ? `إجمالي ${totalUsers} مستخدم`
              : `Total ${totalUsers} users`}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadUsers} className={buttonClass}>
            <RefreshCw size={18} />
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <UserPlus size={18} />
            <span>{language === "ar" ? "إضافة مستخدم" : "Add User"}</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <Users size={24} className="mx-auto mb-2 text-blue-500" />
          <p className="text-2xl font-bold">{stats.total || totalUsers}</p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "إجمالي المستخدمين" : "Total Users"}
          </p>
        </div>
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <UserCheck size={24} className="mx-auto mb-2 text-green-500" />
          <p className="text-2xl font-bold text-green-600">
            {stats.active || 0}
          </p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "نشط" : "Active"}
          </p>
        </div>
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <UserX size={24} className="mx-auto mb-2 text-gray-500" />
          <p className="text-2xl font-bold text-gray-600">
            {stats.inactive || 0}
          </p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "غير نشط" : "Inactive"}
          </p>
        </div>
        <div className={`${cardClass} rounded-lg p-4 text-center`}>
          <Shield size={24} className="mx-auto mb-2 text-purple-500" />
          <p className="text-2xl font-bold text-purple-600">
            {stats.admins || 0}
          </p>
          <p className="text-sm opacity-75">
            {language === "ar" ? "مديرين" : "Admins"}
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
              language === "ar" ? "بحث عن مستخدم..." : "Search users..."
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full ${language === "ar" ? "pr-10" : "pl-10"} p-2 border rounded-lg ${highContrast ? "bg-black text-yellow-300 border-yellow-300" : "border-gray-300"}`}
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className={`px-3 py-2 border rounded-lg ${highContrast ? "bg-black text-yellow-300 border-yellow-300" : "border-gray-300"}`}
        >
          <option value="all">
            {language === "ar" ? "جميع الأدوار" : "All Roles"}
          </option>
          <option value="user">{language === "ar" ? "مستخدم" : "User"}</option>
          <option value="admin">{language === "ar" ? "مدير" : "Admin"}</option>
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
          <option value="pending">
            {language === "ar" ? "قيد الانتظار" : "Pending"}
          </option>
        </select>
      </div>

      {/* Users Table */}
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
                  {language === "ar" ? "البريد الإلكتروني" : "Email"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "الهاتف" : "Phone"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "الدور" : "Role"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "الحالة" : "Status"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "تاريخ التسجيل" : "Joined"}
                </th>
                <th className="text-left p-3">
                  {language === "ar" ? "الإجراءات" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className={`border-b ${highContrast ? "border-yellow-300" : "border-gray-200"} hover:bg-gray-50 transition`}
                >
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold">
                        {user.name.charAt(0)}
                      </div>
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3">{user.phone || "-"}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${roleColors[user.role]}`}
                    >
                      {user.role === "admin"
                        ? language === "ar"
                          ? "مدير"
                          : "Admin"
                        : language === "ar"
                          ? "مستخدم"
                          : "User"}
                    </span>
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${statusColors[user.status] || statusColors.pending}`}
                    >
                      {user.status === "active"
                        ? language === "ar"
                          ? "نشط"
                          : "Active"
                        : user.status === "inactive"
                          ? language === "ar"
                            ? "غير نشط"
                            : "Inactive"
                          : language === "ar"
                            ? "قيد الانتظار"
                            : "Pending"}
                    </span>
                  </td>
                  <td className="p-3">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openViewModal(user)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title={language === "ar" ? "عرض" : "View"}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => openEditModal(user)}
                        className="p-1 text-green-600 hover:bg-green-50 rounded"
                        title={language === "ar" ? "تعديل" : "Edit"}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => toggleUserStatus(user.id, user.status)}
                        className="p-1 text-yellow-600 hover:bg-yellow-50 rounded"
                        title={
                          user.status === "active"
                            ? language === "ar"
                              ? "تعليق"
                              : "Suspend"
                            : language === "ar"
                              ? "تنشيط"
                              : "Activate"
                        }
                      >
                        {user.status === "active" ? (
                          <Lock size={16} />
                        ) : (
                          <Unlock size={16} />
                        )}
                      </button>
                      <button
                        onClick={() => openDeleteModal(user)}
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

        {users.length === 0 && (
          <div className="text-center py-12">
            <Users size={48} className="mx-auto mb-2 opacity-50" />
            <p>{language === "ar" ? "لا توجد مستخدمين" : "No users found"}</p>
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

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className={`${cardClass} rounded-2xl w-full max-w-md p-6`}>
            <div className="flex justify-between items-center mb-4">
              <h2 className={`${largeText ? "text-2xl" : "text-xl"} font-bold`}>
                {language === "ar" ? "إضافة مستخدم" : "Add User"}
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className={buttonClass}
              >
                ✕
              </button>
            </div>
            <div className="space-y-4">
              <input
                type="text"
                placeholder={language === "ar" ? "الاسم" : "Name"}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className={inputClass}
              />
              <input
                type="email"
                placeholder={language === "ar" ? "البريد الإلكتروني" : "Email"}
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className={inputClass}
              />
              <input
                type="password"
                placeholder={language === "ar" ? "كلمة المرور" : "Password"}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className={inputClass}
              />
              <input
                type="tel"
                placeholder={language === "ar" ? "رقم الهاتف" : "Phone"}
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className={inputClass}
              />
              <input
                type="text"
                placeholder={language === "ar" ? "الموقع" : "Location"}
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className={inputClass}
              />
              <select
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                className={inputClass}
              >
                <option value="user">
                  {language === "ar" ? "مستخدم" : "User"}
                </option>
                <option value="admin">
                  {language === "ar" ? "مدير" : "Admin"}
                </option>
              </select>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className={`${buttonClass} flex-1`}
              >
                {language === "ar" ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={createUser}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {language === "ar" ? "إضافة" : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className={`${cardClass} rounded-2xl w-full max-w-md p-6`}>
            <div className="flex justify-between items-center mb-4">
              <h2 className={`${largeText ? "text-2xl" : "text-xl"} font-bold`}>
                {language === "ar" ? "تعديل مستخدم" : "Edit User"}
              </h2>
              <button
                onClick={() => setShowEditModal(false)}
                className={buttonClass}
              >
                ✕
              </button>
            </div>
            <div className="space-y-4">
              <input
                type="text"
                placeholder={language === "ar" ? "الاسم" : "Name"}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className={inputClass}
              />
              <input
                type="email"
                placeholder={language === "ar" ? "البريد الإلكتروني" : "Email"}
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className={inputClass}
              />
              <input
                type="password"
                placeholder={
                  language === "ar"
                    ? "كلمة المرور (اتركها فارغة للتغيير)"
                    : "Password (leave blank to keep)"
                }
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className={inputClass}
              />
              <input
                type="tel"
                placeholder={language === "ar" ? "رقم الهاتف" : "Phone"}
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className={inputClass}
              />
              <input
                type="text"
                placeholder={language === "ar" ? "الموقع" : "Location"}
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className={inputClass}
              />
              <select
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                className={inputClass}
              >
                <option value="user">
                  {language === "ar" ? "مستخدم" : "User"}
                </option>
                <option value="admin">
                  {language === "ar" ? "مدير" : "Admin"}
                </option>
              </select>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowEditModal(false)}
                className={`${buttonClass} flex-1`}
              >
                {language === "ar" ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={updateUser}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {language === "ar" ? "حفظ" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View User Modal */}
      {showViewModal && selectedUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className={`${cardClass} rounded-2xl w-full max-w-md p-6`}>
            <div className="flex justify-between items-center mb-4">
              <h2 className={`${largeText ? "text-2xl" : "text-xl"} font-bold`}>
                {language === "ar" ? "تفاصيل المستخدم" : "User Details"}
              </h2>
              <button
                onClick={() => setShowViewModal(false)}
                className={buttonClass}
              >
                ✕
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-500 text-white flex items-center justify-center text-2xl font-bold">
                  {selectedUser.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{selectedUser.name}</h3>
                  <p className="text-sm opacity-75">{selectedUser.email}</p>
                </div>
              </div>
              <div className="border-t pt-4 space-y-2">
                <p>
                  <strong>
                    {language === "ar" ? "رقم الهاتف:" : "Phone:"}
                  </strong>{" "}
                  {selectedUser.phone || "-"}
                </p>
                <p>
                  <strong>{language === "ar" ? "الموقع:" : "Location:"}</strong>{" "}
                  {selectedUser.location || "-"}
                </p>
                <p>
                  <strong>{language === "ar" ? "الدور:" : "Role:"}</strong>{" "}
                  {selectedUser.role === "admin"
                    ? language === "ar"
                      ? "مدير"
                      : "Admin"
                    : language === "ar"
                      ? "مستخدم"
                      : "User"}
                </p>
                <p>
                  <strong>{language === "ar" ? "الحالة:" : "Status:"}</strong>{" "}
                  {selectedUser.status === "active"
                    ? language === "ar"
                      ? "نشط"
                      : "Active"
                    : language === "ar"
                      ? "غير نشط"
                      : "Inactive"}
                </p>
                <p>
                  <strong>
                    {language === "ar" ? "تاريخ التسجيل:" : "Joined:"}
                  </strong>{" "}
                  {new Date(selectedUser.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedUser && (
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
                ? `هل أنت متأكد من حذف ${selectedUser.name}؟`
                : `Are you sure you want to delete ${selectedUser.name}?`}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className={`${buttonClass} flex-1`}
              >
                {language === "ar" ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={deleteUser}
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
