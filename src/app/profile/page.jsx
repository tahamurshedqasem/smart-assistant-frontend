"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Heart,
  Settings,
  Bell,
  Shield,
  LogOut,
  Edit2,
  Save,
  X,
  Camera,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Globe,
  Lock,
  History,
  Star,
  Info,
  AlertCircle,
  CheckCircle,
  Trash2,
  Award,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import api from "@/lib/api";

export default function ProfilePage() {
  const router = useRouter();
  const recognitionRef = useRef(null);
  const mainRef = useRef(null);
  const avatarInputRef = useRef(null);

  const [language, setLanguage] = useState("ar");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [editMode, setEditMode] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [activityHistory, setActivityHistory] = useState([]);

  // User data
  const [userData, setUserData] = useState({
    id: null,
    name: "",
    email: "",
    phone: "",
    location: "",
    joinDate: "",
    avatar: "",
    bio: "",
    stats: {
      servicesUsed: 0,
      favorites: 0,
      reviews: 0,
      yearsActive: 0,
    },
  });

  const [formData, setFormData] = useState({ ...userData });

  // API URL
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://smart-assistant-production.up.railway.app/api";

  /* ================= LOAD USER DATA FROM API ================= */
  const loadUserProfile = async () => {
    setLoading(true);
    try {
      // Get current user
      const response = await api.get("/profile");

      if (response.data) {
        const user = response.data;
        const formattedUser = {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone || "",
          location: user.location || "",
          joinDate: user.created_at || new Date().toISOString(),
          avatar:
            user.avatar ||
            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde",
          bio:
            user.bio ||
            (language === "ar" ? "مستخدم في المنصة" : "Platform user"),
          stats: {
            servicesUsed: user.bookings_count || 0,
            favorites: user.favorites_count || 0,
            reviews: user.reviews_count || 0,
            yearsActive:
              Math.floor(
                (new Date() - new Date(user.created_at)) /
                  (1000 * 60 * 60 * 24 * 365),
              ) || 1,
          },
        };

        setUserData(formattedUser);
        setFormData(formattedUser);
      }
    } catch (error) {
      console.error("Error loading profile:", error);
      if (error.response?.status === 401) {
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  /* ================= LOAD FAVORITES ================= */
  const loadFavorites = async () => {
    try {
      const response = await api.get("/favorites");
      if (response.data) {
        setFavorites(response.data.data || []);
      }
    } catch (error) {
      console.error("Error loading favorites:", error);
    }
  };

  /* ================= LOAD ACTIVITY HISTORY ================= */
  const loadActivityHistory = async () => {
    try {
      const response = await api.get("/profile/activity");
      if (response.data) {
        setActivityHistory(response.data.data || []);
      } else {
        // Fallback data
        setActivityHistory([
          {
            id: 1,
            type: "booking",
            service:
              language === "ar"
                ? "مركز التنقل بالرياض"
                : "Riyadh Mobility Center",
            date: "2024-03-15",
            status: "completed",
          },
          {
            id: 2,
            type: "favorite",
            service:
              language === "ar" ? "مركز تعلم برايل" : "Braille Learning Hub",
            date: "2024-03-10",
            status: "active",
          },
        ]);
      }
    } catch (error) {
      console.error("Error loading activity:", error);
    }
  };

  /* ================= UPDATE PROFILE ================= */
  const updateProfile = async () => {
    try {
      const response = await api.put("/profile", {
        name: formData.name,
        phone: formData.phone,
        location: formData.location,
        bio: formData.bio,
      });

      if (response.data) {
        setUserData(formData);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error updating profile:", error);
      return false;
    }
  };

  /* ================= CHANGE PASSWORD ================= */
  const changePassword = async (currentPassword, newPassword) => {
    try {
      await api.post("/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: newPassword,
      });
      return true;
    } catch (error) {
      console.error("Error changing password:", error);
      return false;
    }
  };

  /* ================= DELETE ACCOUNT ================= */
  const deleteAccount = async () => {
    try {
      await api.delete("/profile");
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user");
      localStorage.removeItem("favorites");
      router.push("/login");
      return true;
    } catch (error) {
      console.error("Error deleting account:", error);
      return false;
    }
  };

  /* ================= LOAD ALL DATA ================= */
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      router.push("/login");
      return;
    }

    loadUserProfile();
    loadFavorites();
    loadActivityHistory();
  }, []);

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

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  // Voice commands
  const startVoice = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      speak(
        language === "ar"
          ? "المتصفح لا يدعم الأوامر الصوتية"
          : "Browser doesn't support voice commands",
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === "ar" ? "ar-SA" : "en-US";

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript.toLowerCase();

      if (command.includes("home") || command.includes("الرئيسية")) {
        router.push("/home");
      } else if (command.includes("services") || command.includes("الخدمات")) {
        router.push("/services");
      } else if (command.includes("favorites") || command.includes("المفضلة")) {
        setActiveTab("favorites");
        speak(language === "ar" ? "المفضلة" : "Favorites");
      } else if (command.includes("activity") || command.includes("النشاطات")) {
        setActiveTab("activity");
        speak(language === "ar" ? "النشاطات" : "Activity");
      } else if (
        command.includes("settings") ||
        command.includes("الإعدادات")
      ) {
        setActiveTab("settings");
        speak(language === "ar" ? "الإعدادات" : "Settings");
      } else if (command.includes("edit") || command.includes("تعديل")) {
        setEditMode(true);
        speak(language === "ar" ? "وضع التعديل" : "Edit mode");
      } else if (command.includes("save") || command.includes("حفظ")) {
        handleSave();
      } else if (command.includes("cancel") || command.includes("إلغاء")) {
        setEditMode(false);
        setFormData({ ...userData });
        speak(language === "ar" ? "تم الإلغاء" : "Cancelled");
      } else if (command.includes("logout") || command.includes("خروج")) {
        handleLogout();
      }
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const stopVoice = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  // Form handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    const success = await updateProfile();
    if (success) {
      setUserData(formData);
      setEditMode(false);
      setShowSuccessMessage(true);
      speak(language === "ar" ? "تم حفظ التغييرات" : "Changes saved");
      setTimeout(() => setShowSuccessMessage(false), 3000);
    } else {
      speak(
        language === "ar" ? "حدث خطأ في حفظ التغييرات" : "Error saving changes",
      );
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append("avatar", file);

      try {
        const response = await api.post("/profile/avatar", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (response.data.avatar) {
          setFormData((prev) => ({ ...prev, avatar: response.data.avatar }));
          setUserData((prev) => ({ ...prev, avatar: response.data.avatar }));
          speak(language === "ar" ? "تم تحديث الصورة" : "Avatar updated");
        }
      } catch (error) {
        console.error("Avatar upload error:", error);
        speak(
          language === "ar" ? "حدث خطأ في رفع الصورة" : "Error uploading image",
        );
      }
    }
  };

  const handlePasswordChange = async () => {
    const currentPassword = document.getElementById("current_password")?.value;
    const newPassword = document.getElementById("new_password")?.value;
    const confirmPassword = document.getElementById("confirm_password")?.value;

    if (newPassword !== confirmPassword) {
      speak(
        language === "ar"
          ? "كلمة المرور الجديدة غير متطابقة"
          : "New passwords do not match",
      );
      return;
    }

    if (newPassword.length < 6) {
      speak(
        language === "ar"
          ? "كلمة المرور يجب أن تكون 6 أحرف على الأقل"
          : "Password must be at least 6 characters",
      );
      return;
    }

    const success = await changePassword(currentPassword, newPassword);
    if (success) {
      setShowPasswordChange(false);
      setShowSuccessMessage(true);
      speak(
        language === "ar"
          ? "تم تغيير كلمة المرور بنجاح"
          : "Password changed successfully",
      );
      setTimeout(() => setShowSuccessMessage(false), 3000);
    } else {
      speak(
        language === "ar"
          ? "كلمة المرور الحالية غير صحيحة"
          : "Current password is incorrect",
      );
    }
  };

  const handleDeleteAccount = async () => {
    await deleteAccount();
  };

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
    localStorage.removeItem("favorites");
    router.push("/login");
  };

  // UI Classes
  const buttonClass = `px-4 py-2 rounded-lg font-medium transition-all ${
    highContrast
      ? "bg-black text-yellow-300 border-2 border-yellow-300 hover:bg-yellow-300 hover:text-black"
      : "bg-gray-100 hover:bg-gray-200"
  }`;

  const activeTabClass = highContrast
    ? "bg-yellow-300 text-black"
    : "bg-blue-600 text-white";

  const inputClass = `w-full p-3 rounded-lg border-2 ${
    highContrast
      ? "bg-black text-yellow-300 border-yellow-300"
      : "border-gray-300 focus:border-blue-500"
  } focus:outline-none focus:ring-4 focus:ring-blue-500`;

  const cardClass = highContrast
    ? "bg-gray-900 border-2 border-yellow-300"
    : "bg-white";

  // Tabs
  const tabs = [
    {
      id: "profile",
      name: language === "ar" ? "الملف الشخصي" : "Profile",
      icon: User,
    },
    {
      id: "favorites",
      name: language === "ar" ? "المفضلة" : "Favorites",
      icon: Heart,
    },
    {
      id: "activity",
      name: language === "ar" ? "النشاطات" : "Activity",
      icon: History,
    },
    {
      id: "settings",
      name: language === "ar" ? "الإعدادات" : "Settings",
      icon: Settings,
    },
  ];

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${highContrast ? "bg-black" : "bg-gray-50"}`}
      >
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>
            {language === "ar"
              ? "جاري تحميل الملف الشخصي..."
              : "Loading profile..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Success Message */}
      {showSuccessMessage && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-6 py-3 rounded-lg shadow-lg ${
            highContrast
              ? "bg-yellow-300 text-black"
              : "bg-green-500 text-white"
          }`}
        >
          <CheckCircle size={20} />
          <span>
            {language === "ar" ? "تم الحفظ بنجاح" : "Saved successfully"}
          </span>
        </div>
      )}

      <main
        ref={mainRef}
        className={`min-h-screen ${highContrast ? "bg-black text-yellow-300" : "bg-gray-50"} p-4 md:p-8`}
      >
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <h1 className={`${largeText ? "text-5xl" : "text-4xl"} font-bold`}>
              {language === "ar" ? "الملف الشخصي" : "Profile"}
            </h1>

            <div className="flex gap-2">
              <button
                onClick={() => setHighContrast(!highContrast)}
                className={buttonClass}
              >
                {highContrast ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
              <button
                onClick={() => setLargeText(!largeText)}
                className={buttonClass}
              >
                {largeText ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button
                onClick={isListening ? stopVoice : startVoice}
                className={`${buttonClass} ${isListening ? "bg-red-500 text-white" : ""}`}
              >
                {isListening ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
              <button
                onClick={
                  isSpeaking
                    ? stopSpeaking
                    : () =>
                        speak(
                          language === "ar" ? "الملف الشخصي" : "Profile page",
                        )
                }
                className={buttonClass}
              >
                {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b pb-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                    isActive ? activeTabClass : buttonClass
                  }`}
                >
                  <Icon size={18} />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>

          {/* Profile Tab */}
          {activeTab === "profile" && (
            <div className={`${cardClass} rounded-2xl shadow-lg p-6 space-y-6`}>
              {/* Avatar Section */}
              <div className="flex items-start gap-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-blue-500">
                    <img
                      src={formData.avatar}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {editMode && (
                    <button
                      onClick={() => avatarInputRef.current.click()}
                      className="absolute bottom-0 right-0 p-1 bg-blue-600 text-white rounded-full"
                    >
                      <Camera size={16} />
                    </button>
                  )}
                  <input
                    type="file"
                    ref={avatarInputRef}
                    onChange={handleAvatarChange}
                    className="hidden"
                    accept="image/*"
                  />
                </div>

                <div className="flex-1">
                  {editMode ? (
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className={`${inputClass} text-xl font-bold`}
                    />
                  ) : (
                    <h2
                      className={`${largeText ? "text-2xl" : "text-xl"} font-bold`}
                    >
                      {userData.name}
                    </h2>
                  )}
                  <p className="opacity-75 mt-1">{userData.bio}</p>
                </div>

                {!editMode && (
                  <button
                    onClick={() => setEditMode(true)}
                    className={buttonClass}
                  >
                    <Edit2 size={18} className="mr-2" />
                    {language === "ar" ? "تعديل" : "Edit"}
                  </button>
                )}
              </div>

              {/* Edit Mode Controls */}
              {editMode && (
                <div className="flex justify-end gap-2 pt-4 border-t">
                  <button
                    onClick={() => {
                      setEditMode(false);
                      setFormData({ ...userData });
                    }}
                    className={buttonClass}
                  >
                    <X size={18} className="mr-2" />
                    {language === "ar" ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    onClick={handleSave}
                    className={`${activeTabClass} px-6`}
                  >
                    <Save size={18} className="mr-2" />
                    {language === "ar" ? "حفظ" : "Save"}
                  </button>
                </div>
              )}

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div>
                  <label className="flex items-center gap-2 text-sm opacity-75">
                    <Mail size={14} />
                    {language === "ar" ? "البريد الإلكتروني" : "Email"}
                  </label>
                  {editMode ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={inputClass}
                      disabled
                    />
                  ) : (
                    <p>{userData.email}</p>
                  )}
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm opacity-75">
                    <Phone size={14} />
                    {language === "ar" ? "رقم الهاتف" : "Phone"}
                  </label>
                  {editMode ? (
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className={inputClass}
                    />
                  ) : (
                    <p>{userData.phone || "-"}</p>
                  )}
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm opacity-75">
                    <MapPin size={14} />
                    {language === "ar" ? "الموقع" : "Location"}
                  </label>
                  {editMode ? (
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      className={inputClass}
                    />
                  ) : (
                    <p>{userData.location || "-"}</p>
                  )}
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm opacity-75">
                    <Calendar size={14} />
                    {language === "ar" ? "تاريخ الانضمام" : "Join Date"}
                  </label>
                  <p>
                    {new Date(userData.joinDate).toLocaleDateString(
                      language === "ar" ? "ar-SA" : "en-US",
                    )}
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                <div className="text-center p-3 bg-opacity-10 bg-blue-500 rounded-lg">
                  <p className="text-2xl font-bold">
                    {userData.stats.servicesUsed}
                  </p>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "خدمات" : "Services"}
                  </p>
                </div>
                <div className="text-center p-3 bg-opacity-10 bg-red-500 rounded-lg">
                  <p className="text-2xl font-bold">
                    {userData.stats.favorites}
                  </p>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "مفضلة" : "Favorites"}
                  </p>
                </div>
                <div className="text-center p-3 bg-opacity-10 bg-yellow-500 rounded-lg">
                  <p className="text-2xl font-bold">{userData.stats.reviews}</p>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "تقييمات" : "Reviews"}
                  </p>
                </div>
                <div className="text-center p-3 bg-opacity-10 bg-green-500 rounded-lg">
                  <p className="text-2xl font-bold">
                    {userData.stats.yearsActive}
                  </p>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "سنوات" : "Years"}
                  </p>
                </div>
              </div>

              {/* Bio Section */}
              <div className="pt-4 border-t">
                <label className="flex items-center gap-2 text-sm opacity-75 mb-2">
                  <Info size={14} />
                  {language === "ar" ? "نبذة عني" : "Bio"}
                </label>
                {editMode ? (
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    rows={3}
                    className={`${inputClass} resize-none`}
                  />
                ) : (
                  <p>{userData.bio}</p>
                )}
              </div>

              {/* Danger Zone */}
              <div className="pt-4 border-t-2 border-red-500">
                <h3 className="text-red-500 font-bold mb-4">
                  {language === "ar" ? "منطقة الخطر" : "Danger Zone"}
                </h3>
                <div className="flex gap-4">
                  <button
                    onClick={() => setShowPasswordChange(true)}
                    className={`${buttonClass} flex items-center gap-2`}
                  >
                    <Lock size={16} />
                    {language === "ar"
                      ? "تغيير كلمة المرور"
                      : "Change Password"}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg"
                  >
                    <Trash2 size={16} />
                    {language === "ar" ? "حذف الحساب" : "Delete Account"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Favorites Tab */}
          {activeTab === "favorites" && (
            <div className={`${cardClass} rounded-2xl shadow-lg p-6`}>
              <h2 className="text-xl font-bold mb-4">
                {language === "ar" ? "المفضلة" : "Favorites"}
              </h2>
              {favorites.length > 0 ? (
                <div className="space-y-3">
                  {favorites.slice(0, 5).map((fav, i) => (
                    <div
                      key={fav.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <p className="font-semibold">
                          {language === "ar"
                            ? fav.service?.name_ar
                            : fav.service?.name_en}
                        </p>
                        <p className="text-sm opacity-75">
                          {fav.service?.location}
                        </p>
                      </div>
                      <Heart size={20} className="text-red-500 fill-red-500" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center opacity-75 py-8">
                  {language === "ar"
                    ? "لا توجد خدمات في المفضلة"
                    : "No favorites yet"}
                </p>
              )}
              {favorites.length > 5 && (
                <div className="text-center mt-4">
                  <Link
                    href="/favorites"
                    className="text-blue-600 hover:underline"
                  >
                    {language === "ar" ? "عرض الكل" : "View All"}
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Activity Tab */}
          {activeTab === "activity" && (
            <div className={`${cardClass} rounded-2xl shadow-lg p-6`}>
              <h2 className="text-xl font-bold mb-4">
                {language === "ar" ? "النشاطات" : "Activity"}
              </h2>
              {activityHistory.length > 0 ? (
                <div className="space-y-3">
                  {activityHistory.map((item, i) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 border rounded-lg"
                    >
                      <div className="p-2 bg-blue-100 text-blue-600 rounded-full">
                        {item.type === "booking" ? (
                          <Calendar size={16} />
                        ) : (
                          <Heart size={16} />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{item.service}</p>
                        <p className="text-sm opacity-75">
                          {new Date(item.date).toLocaleDateString()}
                        </p>
                      </div>
                      {item.status === "completed" && (
                        <CheckCircle size={16} className="text-green-500" />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center opacity-75 py-8">
                  {language === "ar" ? "لا توجد نشاطات بعد" : "No activity yet"}
                </p>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <div className={`${cardClass} rounded-2xl shadow-lg p-6 space-y-6`}>
              <div>
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Globe size={18} />
                  {language === "ar" ? "اللغة" : "Language"}
                </h3>
                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      setLanguage("ar");
                      localStorage.setItem("assistantLang", "ar");
                    }}
                    className={`px-4 py-2 rounded-lg ${language === "ar" ? activeTabClass : buttonClass}`}
                  >
                    العربية
                  </button>
                  <button
                    onClick={() => {
                      setLanguage("en");
                      localStorage.setItem("assistantLang", "en");
                    }}
                    className={`px-4 py-2 rounded-lg ${language === "en" ? activeTabClass : buttonClass}`}
                  >
                    English
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Eye size={18} />
                  {language === "ar" ? "إمكانية الوصول" : "Accessibility"}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>
                      {language === "ar" ? "التباين العالي" : "High Contrast"}
                    </span>
                    <button
                      onClick={() => setHighContrast(!highContrast)}
                      className={`w-12 h-6 rounded-full transition-colors ${highContrast ? "bg-yellow-300" : "bg-gray-300"}`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-white transition-transform ${highContrast ? "translate-x-6" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>{language === "ar" ? "نص كبير" : "Large Text"}</span>
                    <button
                      onClick={() => setLargeText(!largeText)}
                      className={`w-12 h-6 rounded-full transition-colors ${largeText ? "bg-yellow-300" : "bg-gray-300"}`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-white transition-transform ${largeText ? "translate-x-6" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Bell size={18} />
                  {language === "ar" ? "الإشعارات" : "Notifications"}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>
                      {language === "ar"
                        ? "إشعارات البريد الإلكتروني"
                        : "Email Notifications"}
                    </span>
                    <button className="w-12 h-6 rounded-full bg-blue-600">
                      <span className="block w-4 h-4 rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>
                      {language === "ar"
                        ? "إشعارات التطبيق"
                        : "Push Notifications"}
                    </span>
                    <button className="w-12 h-6 rounded-full bg-gray-300">
                      <span className="block w-4 h-4 rounded-full bg-white translate-x-1" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Logout Button */}
          <div className="flex justify-center pt-8">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-8 py-3 bg-red-600 text-white rounded-lg"
            >
              <LogOut size={18} />
              {language === "ar" ? "تسجيل الخروج" : "Logout"}
            </button>
          </div>
        </div>

        {/* Password Change Modal */}
        {showPasswordChange && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div className={`${cardClass} rounded-2xl w-full max-w-md p-6`}>
              <h2 className="text-xl font-bold mb-4">
                {language === "ar" ? "تغيير كلمة المرور" : "Change Password"}
              </h2>
              <div className="space-y-4">
                <input
                  id="current_password"
                  type="password"
                  placeholder={
                    language === "ar"
                      ? "كلمة المرور الحالية"
                      : "Current Password"
                  }
                  className={inputClass}
                />
                <input
                  id="new_password"
                  type="password"
                  placeholder={
                    language === "ar" ? "كلمة المرور الجديدة" : "New Password"
                  }
                  className={inputClass}
                />
                <input
                  id="confirm_password"
                  type="password"
                  placeholder={
                    language === "ar" ? "تأكيد كلمة المرور" : "Confirm Password"
                  }
                  className={inputClass}
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowPasswordChange(false)}
                  className={`${buttonClass} flex-1`}
                >
                  {language === "ar" ? "إلغاء" : "Cancel"}
                </button>
                <button
                  onClick={handlePasswordChange}
                  className={`${activeTabClass} flex-1`}
                >
                  {language === "ar" ? "تغيير" : "Change"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div
              className={`${cardClass} rounded-2xl w-full max-w-md p-6 text-center`}
            >
              <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2">
                {language === "ar" ? "حذف الحساب" : "Delete Account"}
              </h2>
              <p className="mb-6">
                {language === "ar"
                  ? "هل أنت متأكد؟ لا يمكن التراجع عن هذا الإجراء"
                  : "Are you sure? This cannot be undone."}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className={`${buttonClass} flex-1`}
                >
                  {language === "ar" ? "إلغاء" : "Cancel"}
                </button>
                <button
                  onClick={handleDeleteAccount}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg"
                >
                  {language === "ar" ? "حذف" : "Delete"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <style jsx>{`
        .high-contrast {
          background-color: black !important;
          color: #ffd700 !important;
        }
        .high-contrast button:focus {
          outline: 4px solid #ffd700;
        }
        .large-text {
          font-size: 120%;
        }
      `}</style>
    </>
  );
}
