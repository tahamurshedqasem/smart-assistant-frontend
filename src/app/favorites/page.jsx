"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  MapPin,
  Star,
  Trash2,
  Calendar,
  Clock,
  Award,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  ShoppingBag,
  Info,
} from "lucide-react";
import api from "@/lib/api";

export default function FavoritesPage() {
  const router = useRouter();
  const recognitionRef = useRef(null);
  const searchInputRef = useRef(null);
  const mainRef = useRef(null);

  const [favorites, setFavorites] = useState([]);
  const [filteredFavorites, setFilteredFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState("ar");
  const [search, setSearch] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [selectedItems, setSelectedItems] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [bulkDeleteMode, setBulkDeleteMode] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    type: "",
    message: "",
  });
  const [voiceHelpVisible, setVoiceHelpVisible] = useState(false);
  const [focusVisible, setFocusVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [user, setUser] = useState(null);

  // API URL
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://smart-assistant-production.up.railway.app/api";

  /* ================= LOAD FAVORITES FROM API ================= */
  const loadFavorites = async () => {
    setLoading(true);
    try {
      const response = await api.get("/favorites");

      if (response.data) {
        // Format favorites data
        const formattedFavorites = response.data.data.map((fav) => ({
          id: fav.id,
          service_id: fav.service_id,
          name: language === "ar" ? fav.service.name_ar : fav.service.name_en,
          description:
            language === "ar"
              ? fav.service.description_ar
              : fav.service.description_en,
          location: fav.service.location,
          rating: fav.service.rating || 0,
          reviews: fav.service.reviews_count || 0,
          image: fav.service.image || "/images/service-placeholder.jpg",
          savedDate: fav.created_at,
          category: fav.service.category_id,
        }));

        setFavorites(formattedFavorites);
        setFilteredFavorites(formattedFavorites);
      }
    } catch (error) {
      console.error("Error loading favorites:", error);
      showNotification(
        "error",
        language === "ar"
          ? "حدث خطأ في تحميل المفضلة"
          : "Error loading favorites",
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= LOAD USER ================= */
  useEffect(() => {
    const currentUser = localStorage.getItem("user");
    if (currentUser) {
      setUser(JSON.parse(currentUser));
    } else {
      // Redirect to login if not authenticated
      router.push("/login");
    }
  }, []);

  /* ================= ACCESSIBILITY SETTINGS ================= */
  useEffect(() => {
    const savedLang = localStorage.getItem("assistantLang");
    const savedContrast = localStorage.getItem("highContrast");
    const savedTextSize = localStorage.getItem("largeText");
    const savedViewMode = localStorage.getItem("viewMode");

    if (savedLang) setLanguage(savedLang);
    if (savedContrast) setHighContrast(savedContrast === "true");
    if (savedTextSize) setLargeText(savedTextSize === "true");
    if (savedViewMode) setViewMode(savedViewMode);
  }, []);

  useEffect(() => {
    if (user) {
      loadFavorites();
    }
  }, [language, user]);

  useEffect(() => {
    localStorage.setItem("highContrast", highContrast);
    document.body.classList.toggle("high-contrast", highContrast);
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem("largeText", largeText);
    document.body.classList.toggle("large-text", largeText);
  }, [largeText]);

  useEffect(() => {
    localStorage.setItem("viewMode", viewMode);
  }, [viewMode]);

  /* ================= FILTER FAVORITES ================= */
  useEffect(() => {
    let result = favorites;

    if (search) {
      result = result.filter(
        (fav) =>
          fav.name.toLowerCase().includes(search.toLowerCase()) ||
          fav.location.toLowerCase().includes(search.toLowerCase()),
      );
    }

    setFilteredFavorites(result);
    setCurrentPage(1);

    if (!loading) {
      const message =
        language === "ar"
          ? `تم العثور على ${result.length} خدمات في المفضلة`
          : `Found ${result.length} services in favorites`;
      speak(message, null, true);
    }
  }, [search, favorites, language, loading]);

  /* ================= FOCUS MANAGEMENT ================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Tab") setFocusVisible(true);
    };
    const handleMouseDown = () => setFocusVisible(false);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handleMouseDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleMouseDown);
    };
  }, []);

  /* ================= SPEECH ================= */
  const speak = (text, callback = null, priority = false) => {
    try {
      if (!priority && isSpeaking) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === "ar" ? "ar-SA" : "en-US";
      utterance.rate = 0.95;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        if (callback) callback();
      };
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error("Speech error:", error);
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  /* ================= VOICE CONTROL ================= */
  const stopVoice = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const startVoice = () => {
    stopVoice();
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

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === "ar" ? "ar-SA" : "en-US";
      recognition.continuous = false;
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event) => {
        const command = event.results[0][0].transcript.toLowerCase();
        handleVoiceCommand(command);
      };
      recognition.start();
      recognitionRef.current = recognition;
    } catch (error) {
      console.error("Voice error:", error);
      setIsListening(false);
    }
  };

  const handleVoiceCommand = (command) => {
    if (command.includes("home") || command.includes("الرئيسية")) {
      router.push("/home");
    } else if (command.includes("services") || command.includes("الخدمات")) {
      router.push("/services");
    } else if (command.includes("profile") || command.includes("الملف")) {
      router.push("/profile");
    } else if (command.includes("search") || command.includes("بحث")) {
      searchInputRef.current?.focus();
      speak(
        language === "ar"
          ? "اكتب ما تبحث عنه في المفضلة"
          : "Type what you're looking for in favorites",
      );
    } else if (command.includes("delete all") || command.includes("حذف الكل")) {
      setBulkDeleteMode(true);
      speak(
        language === "ar"
          ? "وضع الحذف الجماعي مفعل. اختر الخدمات التي تريد حذفها"
          : "Bulk delete mode activated. Select services to delete",
      );
    } else if (command.includes("help") || command.includes("مساعدة")) {
      showVoiceHelp();
    } else {
      handleNumberSelection(command);
    }
  };

  const showVoiceHelp = () => {
    const helpText =
      language === "ar"
        ? "الأوامر المتاحة: الرئيسية، الخدمات، الملف الشخصي، بحث، حذف الكل، مساعدة، أو رقم الخدمة"
        : "Available commands: home, services, profile, search, delete all, help, or service number";
    setVoiceHelpVisible(true);
    speak(helpText);
    setTimeout(() => setVoiceHelpVisible(false), 5000);
  };

  const handleNumberSelection = (speech) => {
    const text = speech.toLowerCase().trim();
    const digitMatch = text.match(/\d+/);
    let selectedNumber = null;

    if (digitMatch) selectedNumber = parseInt(digitMatch[0]);

    if (
      selectedNumber &&
      selectedNumber >= 1 &&
      selectedNumber <= filteredFavorites.length
    ) {
      const service = filteredFavorites[selectedNumber - 1];
      speak(
        language === "ar"
          ? `جارٍ فتح ${service.name}`
          : `Opening ${service.name}`,
      );
      router.push(`/services/${service.service_id}`);
    } else {
      speak(language === "ar" ? "الرقم غير صحيح" : "Invalid number");
    }
  };

  /* ================= FAVORITE ACTIONS ================= */
  const removeFromFavorites = async (serviceId, serviceName) => {
    try {
      // Call API to remove favorite
      await api.post(`/favorites/${serviceId}`);

      // Update local state
      const updatedFavorites = favorites.filter(
        (fav) => fav.service_id !== serviceId,
      );
      setFavorites(updatedFavorites);
      setFilteredFavorites(updatedFavorites);

      // Update localStorage
      const localFavorites =
        JSON.parse(localStorage.getItem("favorites")) || [];
      const updatedLocalFavorites = localFavorites.filter(
        (id) => id !== serviceId,
      );
      localStorage.setItem("favorites", JSON.stringify(updatedLocalFavorites));

      showNotification(
        "success",
        language === "ar"
          ? `تم إزالة ${serviceName} من المفضلة`
          : `${serviceName} removed from favorites`,
      );

      speak(
        language === "ar"
          ? `تم إزالة ${serviceName} من المفضلة`
          : `${serviceName} removed from favorites`,
      );
    } catch (error) {
      console.error("Error removing favorite:", error);
      showNotification(
        "error",
        language === "ar"
          ? "حدث خطأ في إزالة الخدمة من المفضلة"
          : "Error removing from favorites",
      );
    }
  };

  const removeSelected = async () => {
    try {
      for (const serviceId of selectedItems) {
        await api.post(`/favorites/${serviceId}`);
      }

      const updatedFavorites = favorites.filter(
        (fav) => !selectedItems.includes(fav.service_id),
      );
      setFavorites(updatedFavorites);
      setFilteredFavorites(updatedFavorites);

      const localFavorites =
        JSON.parse(localStorage.getItem("favorites")) || [];
      const updatedLocalFavorites = localFavorites.filter(
        (id) => !selectedItems.includes(id),
      );
      localStorage.setItem("favorites", JSON.stringify(updatedLocalFavorites));

      showNotification(
        "success",
        language === "ar"
          ? `تم إزالة ${selectedItems.length} خدمات من المفضلة`
          : `${selectedItems.length} services removed from favorites`,
      );

      setSelectedItems([]);
      setBulkDeleteMode(false);
    } catch (error) {
      console.error("Error removing selected:", error);
      showNotification(
        "error",
        language === "ar"
          ? "حدث خطأ في إزالة الخدمات المحددة"
          : "Error removing selected services",
      );
    }
  };

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(
      () => setNotification({ show: false, type: "", message: "" }),
      3000,
    );
  };

  const toggleSelectItem = (serviceId) => {
    if (selectedItems.includes(serviceId)) {
      setSelectedItems(selectedItems.filter((id) => id !== serviceId));
    } else {
      setSelectedItems([...selectedItems, serviceId]);
    }
  };

  const selectAll = () => {
    if (selectedItems.length === filteredFavorites.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredFavorites.map((fav) => fav.service_id));
    }
  };

  /* ================= ANNOUNCE FAVORITES ================= */
  const announceFavorites = () => {
    if (filteredFavorites.length === 0) {
      speak(
        language === "ar"
          ? "المفضلة فارغة. أضف خدمات إلى المفضلة للوصول السريع"
          : "Favorites is empty. Add services to favorites for quick access",
      );
      return;
    }

    let message =
      language === "ar"
        ? `لديك ${filteredFavorites.length} خدمات في المفضلة: `
        : `You have ${filteredFavorites.length} services in favorites: `;

    filteredFavorites.slice(0, 5).forEach((fav, idx) => {
      message +=
        language === "ar"
          ? `${idx + 1}- ${fav.name} في ${fav.location}. `
          : `${idx + 1}- ${fav.name} in ${fav.location}. `;
    });

    if (filteredFavorites.length > 5) {
      message +=
        language === "ar"
          ? `و ${filteredFavorites.length - 5} خدمات أخرى. `
          : `and ${filteredFavorites.length - 5} more services. `;
    }

    speak(message);
  };

  /* ================= UI CLASSES ================= */
  const buttonBaseClass = `px-4 py-2 rounded-lg font-medium transition-all ${
    focusVisible ? "focus:outline-none focus:ring-4 focus:ring-blue-500" : ""
  } ${
    highContrast
      ? "bg-black text-yellow-300 border-2 border-yellow-300 hover:bg-yellow-300 hover:text-black"
      : "hover:bg-gray-100"
  }`;

  const cardClass = highContrast
    ? "bg-gray-900 border-2 border-yellow-300"
    : "bg-white";

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredFavorites.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(filteredFavorites.length / itemsPerPage);

  const goToPage = (pageNumber) => {
    setCurrentPage(pageNumber);
    const message =
      language === "ar"
        ? `الصفحة ${pageNumber} من ${totalPages}`
        : `Page ${pageNumber} of ${totalPages}`;
    speak(message, null, true);
    mainRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${highContrast ? "bg-black" : "bg-gray-50"}`}
      >
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className={largeText ? "text-xl" : "text-lg"}>
            {language === "ar"
              ? "جاري تحميل المفضلة..."
              : "Loading favorites..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Screen Reader Announcer */}
      <div
        id="sr-announcer"
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      />

      {/* Notification */}
      {notification.show && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg flex items-center gap-3 ${
            notification.type === "success"
              ? highContrast
                ? "bg-yellow-300 text-black"
                : "bg-green-500 text-white"
              : highContrast
                ? "bg-yellow-300 text-black"
                : "bg-red-500 text-white"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle size={20} />
          ) : (
            <AlertCircle size={20} />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Skip to main content */}
      <a
        href="#main-content"
        className={`skip-link ${focusVisible ? "focus:top-4" : ""}`}
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
      >
        {language === "ar"
          ? "تخطي إلى المحتوى الرئيسي"
          : "Skip to main content"}
      </a>

      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        className={`min-h-screen ${highContrast ? "bg-black text-yellow-300" : "bg-gray-50"} p-4 md:p-8 transition-colors`}
      >
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <Heart size={32} className="text-red-500 fill-red-500" />
              <h1
                className={`${largeText ? "text-5xl" : "text-4xl"} font-bold`}
              >
                {language === "ar" ? "المفضلة" : "Favorites"}
              </h1>
            </div>

            {/* Accessibility Controls */}
            <div className="flex gap-2">
              <button
                onClick={() => setHighContrast(!highContrast)}
                className={buttonBaseClass}
              >
                {highContrast ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
              <button
                onClick={() => setLargeText(!largeText)}
                className={buttonBaseClass}
              >
                {largeText ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button
                onClick={() =>
                  setViewMode(viewMode === "grid" ? "list" : "grid")
                }
                className={buttonBaseClass}
              >
                {viewMode === "grid" ? <X size={20} /> : <Filter size={20} />}
              </button>
              <button
                onClick={isListening ? stopVoice : startVoice}
                className={`${buttonBaseClass} ${isListening ? (highContrast ? "bg-yellow-300 text-black" : "bg-red-600 text-white") : ""}`}
              >
                {isListening ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
              <button
                onClick={isSpeaking ? stopSpeaking : announceFavorites}
                className={buttonBaseClass}
              >
                {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
            </div>
          </div>

          {/* Voice Help Banner */}
          {voiceHelpVisible && (
            <div
              className={`${highContrast ? "bg-yellow-300 text-black" : "bg-blue-100 text-blue-800"} p-4 rounded-lg animate-pulse`}
            >
              <p className="font-bold">
                🎤{" "}
                {language === "ar"
                  ? "الأوامر الصوتية المتاحة:"
                  : "Available voice commands:"}
              </p>
              <p className="text-sm">
                {language === "ar"
                  ? "قل: الرئيسية، الخدمات، الملف الشخصي، بحث، حذف الكل، مساعدة، أو رقم الخدمة"
                  : "Say: home, services, profile, search, delete all, help, or service number"}
              </p>
            </div>
          )}

          {/* Stats Bar */}
          <div
            className={`${cardClass} rounded-xl p-4 flex flex-wrap justify-between items-center gap-4`}
          >
            <p>
              📊{" "}
              {language === "ar"
                ? `لديك ${filteredFavorites.length} خدمات في المفضلة`
                : `${filteredFavorites.length} services in favorites`}
            </p>
            <div className="flex gap-2">
              {bulkDeleteMode && selectedItems.length > 0 && (
                <button
                  onClick={removeSelected}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  🗑️{" "}
                  {language === "ar"
                    ? `حذف (${selectedItems.length})`
                    : `Delete (${selectedItems.length})`}
                </button>
              )}
              {!bulkDeleteMode && filteredFavorites.length > 0 && (
                <button
                  onClick={() => setBulkDeleteMode(true)}
                  className={`${buttonBaseClass} flex items-center gap-2`}
                >
                  <Trash2 size={18} />
                  {language === "ar" ? "حذف جماعي" : "Bulk Delete"}
                </button>
              )}
              {bulkDeleteMode && (
                <button
                  onClick={() => {
                    setBulkDeleteMode(false);
                    setSelectedItems([]);
                  }}
                  className={buttonBaseClass}
                >
                  {language === "ar" ? "إلغاء" : "Cancel"}
                </button>
              )}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              ref={searchInputRef}
              type="text"
              placeholder={
                language === "ar" ? "ابحث في المفضلة..." : "Search favorites..."
              }
              className={`w-full pl-10 pr-4 py-3 rounded-lg border-2 ${
                highContrast
                  ? "bg-black text-yellow-300 border-yellow-300"
                  : "border-gray-300 focus:border-blue-500"
              } focus:outline-none focus:ring-4 focus:ring-blue-500`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Empty State */}
          {filteredFavorites.length === 0 && (
            <div className={`${cardClass} rounded-2xl p-12 text-center`}>
              <Heart size={64} className="mx-auto text-gray-300 mb-4" />
              <h2
                className={`${largeText ? "text-2xl" : "text-xl"} font-bold mb-2`}
              >
                {language === "ar" ? "المفضلة فارغة" : "Favorites is empty"}
              </h2>
              <p className="text-gray-500 mb-6">
                {language === "ar"
                  ? "أضف خدمات إلى المفضلة للوصول السريع"
                  : "Add services to favorites for quick access"}
              </p>
              <Link
                href="/services"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {language === "ar" ? "استعرض الخدمات" : "Browse Services"}
              </Link>
            </div>
          )}

          {/* Favorites Grid/List */}
          {filteredFavorites.length > 0 && (
            <>
              <div className="flex justify-between items-center">
                <p className="opacity-75">
                  {language === "ar"
                    ? `عرض ${indexOfFirstItem + 1}-${Math.min(indexOfLastItem, filteredFavorites.length)} من ${filteredFavorites.length}`
                    : `Showing ${indexOfFirstItem + 1}-${Math.min(indexOfLastItem, filteredFavorites.length)} of ${filteredFavorites.length}`}
                </p>
                {bulkDeleteMode && (
                  <button onClick={selectAll} className={buttonBaseClass}>
                    {selectedItems.length === filteredFavorites.length
                      ? language === "ar"
                        ? "إلغاء التحديد الكل"
                        : "Deselect All"
                      : language === "ar"
                        ? "تحديد الكل"
                        : "Select All"}
                  </button>
                )}
              </div>

              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    : "space-y-4"
                }
              >
                {currentItems.map((item, index) => (
                  <article
                    key={item.id}
                    className={`${cardClass} rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition ${
                      viewMode === "list" ? "flex flex-col md:flex-row" : ""
                    }`}
                  >
                    {bulkDeleteMode && (
                      <div className="absolute top-2 left-2 z-10">
                        <input
                          type="checkbox"
                          checked={selectedItems.includes(item.service_id)}
                          onChange={() => toggleSelectItem(item.service_id)}
                          className="w-5 h-5 text-red-500 rounded"
                        />
                      </div>
                    )}

                    <div
                      className={`${viewMode === "list" ? "md:w-48 h-48" : "h-48"} relative`}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs ${highContrast ? "bg-yellow-300 text-black" : "bg-red-500 text-white"}`}
                      >
                        #{indexOfFirstItem + index + 1}
                      </span>
                    </div>

                    <div className="p-4 flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3
                            className={`${largeText ? "text-xl" : "text-lg"} font-bold mb-1`}
                          >
                            {item.name}
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                            <MapPin size={14} />
                            <span>{item.location}</span>
                          </div>
                        </div>
                        {!bulkDeleteMode && (
                          <button
                            onClick={() =>
                              removeFromFavorites(item.service_id, item.name)
                            }
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>

                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {item.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star size={16} fill="currentColor" />
                          <span className="font-medium">{item.rating}</span>
                          <span className="text-gray-400 text-xs">
                            ({item.reviews})
                          </span>
                        </div>
                        <Link
                          href={`/services/${item.service_id}`}
                          className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                        >
                          {language === "ar"
                            ? "عرض التفاصيل ←"
                            : "View Details →"}
                        </Link>
                      </div>

                      <div className="mt-3 pt-2 border-t text-xs text-gray-400 flex items-center gap-1">
                        <Clock size={12} />
                        <span>
                          {language === "ar" ? "مضاف" : "Added"}{" "}
                          {new Date(item.savedDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav className="flex justify-center items-center gap-4 mt-8">
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`${buttonBaseClass} ${currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <ChevronLeft size={18} />{" "}
                    {language === "ar" ? "السابق" : "Previous"}
                  </button>
                  <span className="font-medium">
                    {language === "ar"
                      ? `صفحة ${currentPage} من ${totalPages}`
                      : `Page ${currentPage} of ${totalPages}`}
                  </span>
                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`${buttonBaseClass} ${currentPage === totalPages ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    {language === "ar" ? "التالي" : "Next"}{" "}
                    <ChevronRight size={18} />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </main>

      <style jsx>{`
        .skip-link {
          position: absolute;
          top: -40px;
          left: 0;
          background: ${highContrast ? "#ffd700" : "#2563eb"};
          color: ${highContrast ? "#000" : "#fff"};
          padding: 8px 16px;
          border-radius: 0 0 4px 4px;
          z-index: 100;
          transition: top 0.3s;
        }
        .skip-link:focus {
          top: 0;
          outline: 4px solid ${highContrast ? "#000" : "#93c5fd"};
        }
        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border-width: 0;
        }
        .high-contrast {
          background-color: black !important;
          color: #ffd700 !important;
        }
        .high-contrast button:focus,
        .high-contrast a:focus,
        .high-contrast input:focus {
          outline: 4px solid #ffd700 !important;
          outline-offset: 2px !important;
        }
        .large-text {
          font-size: 120%;
        }
        .large-text h1 {
          font-size: 3.5rem;
        }
        .large-text h2 {
          font-size: 2rem;
        }
        .large-text p {
          font-size: 1.2rem;
        }
      `}</style>
    </>
  );
}
