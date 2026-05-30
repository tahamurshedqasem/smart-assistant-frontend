"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  MapPin,
  Mic,
  MicOff,
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Star,
  Clock,
  Award,
  Grid3x3,
  List,
  Eye,
  EyeOff,
} from "lucide-react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function ServicesPage() {
  const router = useRouter();
  const recognitionRef = useRef(null);
  const filteredRef = useRef([]);
  const searchInputRef = useRef(null);
  const mainRef = useRef(null);
  const gridRef = useRef(null);

  const [services, setServices] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState("ar");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [selectedService, setSelectedService] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [focusVisible, setFocusVisible] = useState(false);
  const [voiceHelpVisible, setVoiceHelpVisible] = useState(false);
  const [categories, setCategories] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalServices, setTotalServices] = useState(0);

  // API URL
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://smart-assistant-production.up.railway.app";

  // Helper function to get image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return "/images/service-placeholder.jpg";

    // If it's already a full URL, return it
    if (imagePath.startsWith("http")) return imagePath;

    // If it starts with /storage, just add the base URL
    if (imagePath.startsWith("/storage")) {
      console.log(imagePath)
      return `https://smart-assistant-production.up.railway.app${imagePath}`;
      
    }


    // If it starts with storage/ (without slash)
    if (imagePath.startsWith("storage/")) {
      return `${API_URL}/${imagePath}`;
    }

    // Default: assume it's stored in storage/services/
    return `${API_URL}/storage/${imagePath}`;
  };

  /* ================= Load Services from API ================= */
  const loadServices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (search) params.append("search", search);
      if (category) params.append("category", category);

      params.append("page", currentPage);
      params.append("per_page", itemsPerPage);

      const response = await api.get(`/services?${params.toString()}`);

      if (response.data) {
        const servicesData = response.data.data || response.data;

        // Process services to ensure images have correct URLs
        const processedServices = servicesData.map((service) => ({
          ...service,
          imageUrl: getImageUrl(service.image),
        }));

        setServices(processedServices);
        setFiltered(processedServices);
        filteredRef.current = processedServices;
        setTotalServices(response.data.total || processedServices.length);
        setTotalPages(
          response.data.last_page ||
            Math.ceil((processedServices.length || 0) / itemsPerPage),
        );

        // Announce loaded services
        if (!loading) {
          announceServices(processedServices);
        }
      }
    } catch (error) {
      console.error("Error loading services:", error);
      speak(
        language === "ar"
          ? "حدث خطأ في تحميل الخدمات"
          : "Error loading services",
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= Load Categories from API ================= */
  const loadCategories = async () => {
    try {
      const response = await api.get("/categories");
      if (response.data) {
        const formattedCategories = response.data.map((cat) => ({
          id: cat.id,
          name: language === "ar" ? cat.name_ar : cat.name_en,
          key: language === "ar" ? cat.name_ar : cat.name_en,
        }));
        setCategories(formattedCategories);
      }
    } catch (error) {
      console.error("Error loading categories:", error);
      // Fallback categories if API fails
      setCategories([
        {
          id: "Rehabilitation",
          name: language === "ar" ? "تأهيل" : "Rehabilitation",
        },
        { id: "Education", name: language === "ar" ? "تعليم" : "Education" },
        { id: "Technology", name: language === "ar" ? "تقنية" : "Technology" },
      ]);
    }
  };

  /* ================= Accessibility Settings ================= */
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
    loadCategories();
  }, [language]);

  useEffect(() => {
    loadServices();
  }, [search, category, currentPage, language]);

  useEffect(() => {
    localStorage.setItem("highContrast", highContrast);
    if (highContrast) {
      document.body.classList.add("high-contrast");
    } else {
      document.body.classList.remove("high-contrast");
    }
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem("largeText", largeText);
    if (largeText) {
      document.body.classList.add("large-text");
    } else {
      document.body.classList.remove("large-text");
    }
  }, [largeText]);

  useEffect(() => {
    localStorage.setItem("viewMode", viewMode);
  }, [viewMode]);

  /* ================= Focus Management ================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Tab") {
        setFocusVisible(true);
      }
    };

    const handleMouseDown = () => {
      setFocusVisible(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handleMouseDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleMouseDown);
    };
  }, []);

  /* ================= Screen Reader Announcements ================= */
  const announceToScreenReader = (message) => {
    setAnnouncements((prev) => [...prev, message]);
    setTimeout(() => {
      setAnnouncements((prev) => prev.slice(1));
    }, 3000);
  };

  /* ================= SPEAK ================= */
  const speak = (text, callback = null, priority = false) => {
    try {
      if (!priority && isSpeaking) return;

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === "ar" ? "ar-SA" : "en-US";
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        if (callback) callback();
      };
      utterance.onerror = () => setIsSpeaking(false);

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
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        announceToScreenReader(
          language === "ar" ? "الميكروفون نشط" : "Microphone active",
        );
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        handleVoiceCommand(transcript);
      };

      recognition.onerror = (event) => {
        console.error("Recognition error:", event.error);
        setIsListening(false);
        if (event.error !== "no-speech") {
          speak(
            language === "ar"
              ? "حدث خطأ في التعرف الصوتي"
              : "Voice recognition error",
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (error) {
      console.error("Voice start error:", error);
      setIsListening(false);
    }
  };

  const handleVoiceCommand = (speech) => {
    if (!speech) return;

    const command = speech.toLowerCase().trim();
    console.log("Voice command:", command);

    if (command.includes("home") || command.includes("الرئيسية")) {
      router.push("/home");
      return;
    }

    if (command.includes("filter") || command.includes("تصفية")) {
      setShowFilters(true);
      speak(language === "ar" ? "تم فتح لوحة التصفية" : "Filter panel opened");
      return;
    }

    if (command.includes("search") || command.includes("بحث")) {
      searchInputRef.current?.focus();
      speak(
        language === "ar" ? "اكتب ما تبحث عنه" : "Type what you're looking for",
      );
      return;
    }

    // Check categories from API
    categories.forEach((cat) => {
      if (command.includes(cat.name.toLowerCase())) {
        setCategory(cat.id);
        speak(
          language === "ar"
            ? `تم تصفية خدمات ${cat.name}`
            : `Filtered by ${cat.name}`,
        );
      }
    });

    if (
      command.includes("clear") ||
      command.includes("إلغاء") ||
      command.includes("مسح")
    ) {
      setSearch("");
      setCategory("");
      setCurrentPage(1);
      speak(language === "ar" ? "تم مسح جميع التصفيات" : "All filters cleared");
      return;
    }

    if (command.includes("grid") || command.includes("شبكة")) {
      setViewMode("grid");
      speak(
        language === "ar" ? "تم تغيير العرض إلى شبكة" : "Switched to grid view",
      );
      return;
    }

    if (command.includes("list") || command.includes("قائمة")) {
      setViewMode("list");
      speak(
        language === "ar"
          ? "تم تغيير العرض إلى قائمة"
          : "Switched to list view",
      );
      return;
    }

    if (command.includes("next") || command.includes("التالي")) {
      if (currentPage < totalPages) {
        setCurrentPage((prev) => prev + 1);
        speak(
          language === "ar"
            ? `الصفحة ${currentPage + 1}`
            : `Page ${currentPage + 1}`,
        );
      }
      return;
    }

    if (command.includes("previous") || command.includes("السابق")) {
      if (currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
        speak(
          language === "ar"
            ? `الصفحة ${currentPage - 1}`
            : `Page ${currentPage - 1}`,
        );
      }
      return;
    }

    if (command.includes("help") || command.includes("مساعدة")) {
      showVoiceHelp();
      return;
    }

    handleNumberSelection(speech);
  };

  const showVoiceHelp = () => {
    const categoryNames = categories.map((c) => c.name).join("، ");
    const helpText =
      language === "ar"
        ? `الأوامر المتاحة: الرئيسية، بحث، تصفية، ${categoryNames}، شبكة، قائمة، التالي، السابق، مسح التصفيات، وأرقام الخدمات`
        : `Available commands: home, search, filter, ${categoryNames}, grid, list, next, previous, clear filters, and service numbers`;

    setVoiceHelpVisible(true);
    speak(helpText);
    setTimeout(() => setVoiceHelpVisible(false), 5000);
  };

  /* ================= HANDLE NUMBER SELECTION ================= */
  const handleNumberSelection = (speech) => {
    if (!speech) {
      startVoice();
      return;
    }

    let text = speech
      .toLowerCase()
      .replace(/[\u064B-\u065F]/g, "")
      .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
      .trim();

    let selectedNumber = null;

    const digitMatch = text.match(/\d+/);
    if (digitMatch) {
      selectedNumber = parseInt(digitMatch[0]);
    }

    const englishNumbers = [
      "one",
      "two",
      "three",
      "four",
      "five",
      "six",
      "seven",
      "eight",
      "nine",
      "ten",
    ];
    const arabicNumbers = [
      "واحد",
      "اثنين",
      "اثنان",
      "ثلاث",
      "أربع",
      "اربع",
      "خمس",
      "ست",
      "سبع",
      "ثمان",
      "تسع",
      "عشر",
    ];

    if (!selectedNumber) {
      englishNumbers.forEach((word, index) => {
        if (text.includes(word)) selectedNumber = index + 1;
      });
    }

    if (!selectedNumber) {
      arabicNumbers.forEach((word, index) => {
        if (text.includes(word)) selectedNumber = index + 1;
      });
    }

    const currentServices = filteredRef.current;

    if (
      selectedNumber &&
      selectedNumber >= 1 &&
      selectedNumber <= currentServices.length
    ) {
      const selectedServiceObj = currentServices[selectedNumber - 1];
      setSelectedService(selectedServiceObj);

      speak(
        language === "ar"
          ? `جارٍ فتح الخدمة رقم ${selectedNumber}: ${selectedServiceObj.name}`
          : `Opening service number ${selectedNumber}: ${selectedServiceObj.name}`,
        () => {
          router.push(`/services/${selectedServiceObj.id}`);
        },
      );
    } else {
      speak(
        language === "ar"
          ? "الرقم غير صحيح. حاول مرة أخرى."
          : "Invalid number. Please try again.",
        () => {
          startVoice();
        },
      );
    }
  };

  /* ================= ANNOUNCE SERVICES ================= */
  const announceServices = (data) => {
    if (!data || data.length === 0) {
      speak(
        language === "ar"
          ? "لا توجد خدمات متاحة. حاول تغيير التصفية."
          : "No services available. Try changing filters.",
      );
      return;
    }

    let message =
      language === "ar"
        ? `مرحباً. لديك ${data.length} خدمات متاحة. `
        : `Welcome. You have ${data.length} available services. `;

    const announceCount = Math.min(3, data.length);
    for (let i = 0; i < announceCount; i++) {
      const service = data[i];
      message +=
        language === "ar"
          ? `الخدمة رقم ${i + 1}: ${service.name} في ${service.location}. `
          : `Service number ${i + 1}: ${service.name} in ${service.location}. `;
    }

    if (data.length > 3) {
      message +=
        language === "ar"
          ? `و ${data.length - 3} خدمات أخرى. `
          : `And ${data.length - 3} more services. `;
    }

    message +=
      language === "ar"
        ? "يمكنك قول رقم الخدمة لفتحها، أو استخدام الأوامر الصوتية للتصفية."
        : "You can say the service number to open it, or use voice commands to filter.";

    speak(message);
    announceToScreenReader(message);
  };

  /* ================= UI CLASSES ================= */
  const buttonBaseClass = `px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
    focusVisible
      ? "focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-offset-2"
      : ""
  } ${
    highContrast
      ? "bg-black text-yellow-300 border-2 border-yellow-300 hover:bg-yellow-300 hover:text-black"
      : "hover:bg-gray-100"
  }`;

  const activeButtonClass = highContrast
    ? "bg-yellow-300 text-black"
    : "bg-blue-600 text-white hover:bg-blue-700";

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);
  const paginationTotalPages = Math.ceil(filtered.length / itemsPerPage);

  const goToPage = (pageNumber) => {
    setCurrentPage(pageNumber);
    const message =
      language === "ar"
        ? `الصفحة ${pageNumber} من ${paginationTotalPages}`
        : `Page ${pageNumber} of ${paginationTotalPages}`;
    speak(message, null, true);
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* Screen Reader Announcer */}
      <div
        id="sr-announcer"
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcements.map((msg, i) => (
          <div key={i}>{msg}</div>
        ))}
      </div>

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
        className={`min-h-screen ${highContrast ? "bg-black text-yellow-300" : "bg-gray-50"} p-4 md:p-8 transition-colors duration-300`}
      >
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1
                className={`${largeText ? "text-5xl" : "text-4xl"} font-bold`}
              >
                {language === "ar" ? "الخدمات" : "Explore Services"}
              </h1>
              <p
                className={`${largeText ? "text-xl" : "text-base"} opacity-75 mt-2`}
              >
                {language === "ar"
                  ? `لدينا ${filtered.length} خدمات متاحة`
                  : `${filtered.length} services available`}
              </p>
            </div>

            {/* Accessibility Controls */}
            <div className="flex gap-2">
              <button
                onClick={() => setHighContrast(!highContrast)}
                className={buttonBaseClass}
                aria-label={
                  highContrast ? "إلغاء التباين العالي" : "تفعيل التباين العالي"
                }
              >
                {highContrast ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>

              <button
                onClick={() =>
                  setViewMode(viewMode === "grid" ? "list" : "grid")
                }
                className={buttonBaseClass}
                aria-label={viewMode === "grid" ? "عرض كقائمة" : "عرض كشبكة"}
              >
                {viewMode === "grid" ? (
                  <List size={20} />
                ) : (
                  <Grid3x3 size={20} />
                )}
              </button>

              <button
                onClick={isListening ? stopVoice : startVoice}
                className={`${buttonBaseClass} ${
                  isListening
                    ? highContrast
                      ? "bg-yellow-300 text-black animate-pulse"
                      : "bg-red-600 text-white"
                    : ""
                }`}
                aria-label={
                  isListening
                    ? "إيقاف الأوامر الصوتية"
                    : "تشغيل الأوامر الصوتية"
                }
              >
                {isListening ? <Mic size={20} /> : <MicOff size={20} />}
              </button>

              <button
                onClick={
                  isSpeaking ? stopSpeaking : () => announceServices(filtered)
                }
                className={buttonBaseClass}
                aria-label={isSpeaking ? "إيقاف القراءة" : "قراءة الخدمات"}
              >
                {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
            </div>
          </div>

          {/* Voice Help Banner */}
          {voiceHelpVisible && (
            <div
              className={`${highContrast ? "bg-yellow-300 text-black" : "bg-blue-100 text-blue-800"} p-4 rounded-lg animate-pulse`}
              role="alert"
            >
              <p className="font-bold">
                {language === "ar"
                  ? "🎤 الأوامر الصوتية المتاحة:"
                  : "🎤 Available voice commands:"}
              </p>
              <p className="text-sm">
                {language === "ar"
                  ? "قل: الرئيسية، بحث، تصفية، تأهيل، تعليم، تقنية، شبكة، قائمة، التالي، السابق، أو رقم الخدمة"
                  : "Say: home, search, filter, rehabilitation, education, technology, grid, list, next, previous, or service number"}
              </p>
            </div>
          )}

          {/* Search and Filter Bar */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                ref={searchInputRef}
                type="text"
                placeholder={
                  language === "ar" ? "ابحث عن خدمات..." : "Search services..."
                }
                className={`w-full pl-10 pr-10 py-3 rounded-lg border-2 ${
                  highContrast
                    ? "bg-black text-yellow-300 border-yellow-300"
                    : "border-gray-300 focus:border-blue-500"
                } focus:outline-none focus:ring-4 focus:ring-blue-500`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={
                  language === "ar" ? "بحث في الخدمات" : "Search services"
                }
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                  aria-label={language === "ar" ? "مسح البحث" : "Clear search"}
                >
                  <X size={20} />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`${buttonBaseClass} flex items-center gap-2`}
              aria-expanded={showFilters}
            >
              <Filter size={20} />
              {language === "ar" ? "تصفية" : "Filter"}
            </button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div
              className={`${highContrast ? "bg-gray-900 border-2 border-yellow-300" : "bg-white"} p-6 rounded-lg shadow-lg`}
              role="region"
              aria-label={language === "ar" ? "لوحة التصفية" : "Filter panel"}
            >
              <h3
                className={`font-bold mb-4 ${largeText ? "text-xl" : "text-lg"}`}
              >
                {language === "ar" ? "التصفية حسب" : "Filter by"}
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block mb-2 font-medium">
                    {language === "ar" ? "الفئة" : "Category"}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setCategory("")}
                      className={`px-4 py-2 rounded-lg ${
                        category === "" ? activeButtonClass : buttonBaseClass
                      }`}
                    >
                      {language === "ar" ? "الكل" : "All"}
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setCategory(cat.id)}
                        className={`px-4 py-2 rounded-lg ${
                          category === cat.id
                            ? activeButtonClass
                            : buttonBaseClass
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setCategory("");
                      setSearch("");
                    }}
                    className={`${buttonBaseClass} flex items-center gap-2`}
                  >
                    <X size={18} />
                    {language === "ar" ? "مسح الكل" : "Clear All"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-20">
              <div
                className={`animate-pulse ${largeText ? "text-xl" : "text-lg"}`}
              >
                {language === "ar"
                  ? "جارٍ تحميل الخدمات..."
                  : "Loading services..."}
              </div>
            </div>
          )}

          {/* Services Grid/List */}
          {!loading && (
            <div ref={gridRef}>
              {filtered.length === 0 ? (
                <div
                  className={`text-center py-20 ${largeText ? "text-xl" : "text-lg"}`}
                >
                  <p className="mb-4">
                    {language === "ar"
                      ? "لا توجد خدمات مطابقة"
                      : "No matching services"}
                  </p>
                  <button
                    onClick={() => {
                      setCategory("");
                      setSearch("");
                    }}
                    className={buttonBaseClass}
                  >
                    {language === "ar" ? "مسح التصفية" : "Clear filters"}
                  </button>
                </div>
              ) : (
                <>
                  <p
                    className={`mb-4 ${largeText ? "text-lg" : "text-sm"} opacity-75`}
                    role="status"
                  >
                    {language === "ar"
                      ? `عرض ${indexOfFirstItem + 1}-${Math.min(indexOfLastItem, filtered.length)} من ${filtered.length} خدمة`
                      : `Showing ${indexOfFirstItem + 1}-${Math.min(indexOfLastItem, filtered.length)} of ${filtered.length} services`}
                  </p>

                  <div
                    className={
                      viewMode === "grid"
                        ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                        : "space-y-4"
                    }
                    role="list"
                    aria-label={
                      language === "ar" ? "قائمة الخدمات" : "Services list"
                    }
                  >
                    {currentItems.map((service, index) => (
                      <article
                        key={service.id}
                        className={`${
                          highContrast
                            ? "bg-gray-900 border-2 border-yellow-300"
                            : "bg-white"
                        } rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow ${
                          viewMode === "list" ? "flex flex-col md:flex-row" : ""
                        }`}
                        role="listitem"
                        aria-labelledby={`service-${service.id}-title`}
                      >
                        <div
                          className={`${viewMode === "list" ? "md:w-64 h-48" : "h-48"} relative overflow-hidden bg-gray-200`}
                        >
                          <img
                            src={service.imageUrl}
                            alt={service.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = "/images/service-placeholder.jpg";
                            }}
                          />
                          <span
                            className={`absolute top-4 left-4 ${
                              highContrast
                                ? "bg-yellow-300 text-black"
                                : "bg-blue-600 text-white"
                            } px-3 py-1 rounded-full text-sm font-medium`}
                          >
                            {language === "ar"
                              ? `#${indexOfFirstItem + index + 1}`
                              : `#${indexOfFirstItem + index + 1}`}
                          </span>
                        </div>

                        <div
                          className={`p-6 flex-1 ${viewMode === "list" ? "md:flex md:flex-col md:justify-between" : ""}`}
                        >
                          <div>
                            <h2
                              id={`service-${service.id}-title`}
                              className={`${largeText ? "text-2xl" : "text-xl"} font-semibold mb-2`}
                            >
                              {service.name}
                            </h2>

                            <p
                              className={`${largeText ? "text-lg" : "text-base"} opacity-80 mb-4`}
                            >
                              {service.description || service.shortDescription}
                            </p>

                            <div className="flex flex-wrap gap-2 mb-4">
                              <span
                                className={`flex items-center gap-1 text-sm ${
                                  highContrast
                                    ? "bg-yellow-300 text-black"
                                    : "bg-blue-100 text-blue-600"
                                } px-2 py-1 rounded`}
                              >
                                <MapPin size={14} />
                                {service.location}
                              </span>

                              <span
                                className={`flex items-center gap-1 text-sm ${
                                  highContrast
                                    ? "bg-yellow-300 text-black"
                                    : "bg-green-100 text-green-600"
                                } px-2 py-1 rounded`}
                              >
                                <Star size={14} />
                                {service.rating} ({service.reviews_count || 0})
                              </span>

                              {service.duration && (
                                <span
                                  className={`flex items-center gap-1 text-sm ${
                                    highContrast
                                      ? "bg-yellow-300 text-black"
                                      : "bg-purple-100 text-purple-600"
                                  } px-2 py-1 rounded`}
                                >
                                  <Clock size={14} />
                                  {service.duration}
                                </span>
                              )}
                            </div>
                          </div>

                          <Link
                            href={`/services/${service.id}`}
                            className={`inline-flex items-center gap-2 ${
                              highContrast
                                ? "text-yellow-300 hover:text-yellow-400"
                                : "text-blue-600 hover:text-blue-700"
                            } font-medium ${largeText ? "text-lg" : "text-base"} focus:outline-none focus:ring-4 focus:ring-blue-500 rounded-lg px-4 py-2`}
                            aria-label={`${language === "ar" ? "عرض تفاصيل" : "View details"} ${service.name}`}
                          >
                            {language === "ar"
                              ? "عرض التفاصيل"
                              : "View Details"}
                            <ChevronLeft
                              size={18}
                              className={language === "ar" ? "" : "rotate-180"}
                            />
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>

                  {/* Pagination */}
                  {paginationTotalPages > 1 && (
                    <nav
                      className="flex justify-center items-center gap-4 mt-8"
                      aria-label={
                        language === "ar" ? "تصفح الصفحات" : "Page navigation"
                      }
                    >
                      <button
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`${buttonBaseClass} flex items-center gap-2 ${currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""}`}
                        aria-label={
                          language === "ar" ? "الصفحة السابقة" : "Previous page"
                        }
                      >
                        <ChevronLeft size={18} />
                        {language === "ar" ? "السابق" : "Previous"}
                      </button>

                      <span
                        className={`${largeText ? "text-lg" : "text-base"} font-medium`}
                      >
                        {language === "ar"
                          ? `صفحة ${currentPage} من ${paginationTotalPages}`
                          : `Page ${currentPage} of ${paginationTotalPages}`}
                      </span>

                      <button
                        onClick={() => goToPage(currentPage + 1)}
                        disabled={currentPage === paginationTotalPages}
                        className={`${buttonBaseClass} flex items-center gap-2 ${currentPage === paginationTotalPages ? "opacity-50 cursor-not-allowed" : ""}`}
                        aria-label={
                          language === "ar" ? "الصفحة التالية" : "Next page"
                        }
                      >
                        {language === "ar" ? "التالي" : "Next"}
                        <ChevronLeft
                          size={18}
                          className={language === "ar" ? "" : "rotate-180"}
                        />
                      </button>
                    </nav>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <style jsx>{`
          .skip-link {
            position: absolute;
            top: -40px;
            left: 0;
            background: ${highContrast ? "#ffd700" : "#2563eb"};
            color: ${highContrast ? "#000" : "#fff"};
            padding: 8px 16px;
            text-decoration: none;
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

          @media (prefers-reduced-motion: reduce) {
            * {
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: 0.01ms !important;
            }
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

          .large-text button {
            font-size: 1.1rem;
            padding: 0.75rem 1.5rem;
          }
        `}</style>
      </main>
    </>
  );
}
