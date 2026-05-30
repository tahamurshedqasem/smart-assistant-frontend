"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  MapPin,
  Star,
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
  TrendingUp,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  User,
  ShoppingBag,
  Info,
  Zap,
  Brain,
  Target,
  Flame,
  Crown,
  Rocket,
} from "lucide-react";
import api from "@/lib/api";

export default function RecommendationsPage() {
  const router = useRouter();
  const recognitionRef = useRef(null);
  const searchInputRef = useRef(null);
  const mainRef = useRef(null);

  const [recommendations, setRecommendations] = useState([]);
  const [trendingServices, setTrendingServices] = useState([]);
  const [similarServices, setSimilarServices] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [personalized, setPersonalized] = useState([]);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState("ar");
  const [search, setSearch] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [activeTab, setActiveTab] = useState("personalized");
  const [voiceHelpVisible, setVoiceHelpVisible] = useState(false);
  const [focusVisible, setFocusVisible] = useState(false);
  const [user, setUser] = useState(null);
  const [feedbackGiven, setFeedbackGiven] = useState({});

  // API URL
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://smart-assistant-production.up.railway.app/api";

  /* ================= LOAD RECOMMENDATIONS FROM API ================= */
  const loadRecommendations = async () => {
    setLoading(true);
    try {
      // Fetch personalized recommendations
      const personalizedResponse = await api.get(
        "/recommendations/personalized",
      );
      setPersonalized(personalizedResponse.data.data || []);

      // Fetch trending services
      const trendingResponse = await api.get("/recommendations/trending");
      setTrendingServices(trendingResponse.data.data || []);

      // Fetch similar services (based on user's history)
      const similarResponse = await api.get("/recommendations/similar");
      setSimilarServices(similarResponse.data.data || []);

      // Fetch recently viewed services
      const recentResponse = await api.get("/recommendations/recent");
      setRecentlyViewed(recentResponse.data.data || []);

      // Combine all recommendations
      const allRecommendations = [
        ...(personalizedResponse.data.data || []),
        ...(trendingResponse.data.data || []),
        ...(similarResponse.data.data || []),
      ];
      setRecommendations(allRecommendations.slice(0, 12));
    } catch (error) {
      console.error("Error loading recommendations:", error);
      // Fallback to local recommendations if API fails
      loadFallbackRecommendations();
    } finally {
      setLoading(false);
    }
  };

  /* ================= FALLBACK RECOMMENDATIONS ================= */
  const loadFallbackRecommendations = () => {
    const fallbackData = [
      {
        id: 1,
        name:
          language === "ar" ? "مركز التنقل بالرياض" : "Riyadh Mobility Center",
        description:
          language === "ar"
            ? "تدريب التنقل للمكفوفين"
            : "Mobility training for blind",
        location: "Riyadh",
        rating: 4.8,
        reviews: 124,
        image: "https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0",
        reason:
          language === "ar"
            ? "شائع بين المستخدمين مثلك"
            : "Popular among users like you",
        score: 98,
      },
      {
        id: 2,
        name: language === "ar" ? "مركز تعلم برايل" : "Braille Learning Hub",
        description:
          language === "ar"
            ? "تعليم برايل شامل"
            : "Comprehensive Braille education",
        location: "Jeddah",
        rating: 4.9,
        reviews: 89,
        image: "https://images.unsplash.com/photo-1510936111840-65e151ad71bb",
        reason:
          language === "ar"
            ? "بناءً على اهتماماتك السابقة"
            : "Based on your past interests",
        score: 95,
      },
      {
        id: 3,
        name:
          language === "ar"
            ? "حلول التقنية المساعدة"
            : "Assistive Tech Solutions",
        description:
          language === "ar"
            ? "أجهزة وبرامج مساعدة"
            : "Assistive devices and software",
        location: "Dammam",
        rating: 4.7,
        reviews: 56,
        image: "https://images.unsplash.com/photo-1581091226033-d5c48150dbaa",
        reason:
          language === "ar" ? "يتطابق مع تفضيلاتك" : "Matches your preferences",
        score: 92,
      },
    ];
    setPersonalized(fallbackData);
    setTrendingServices(fallbackData);
    setSimilarServices(fallbackData);
    setRecommendations(fallbackData);
  };

  /* ================= LOAD USER ================= */
  useEffect(() => {
    const currentUser = localStorage.getItem("user");
    if (currentUser) {
      setUser(JSON.parse(currentUser));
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
      loadRecommendations();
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
    } else if (command.includes("favorites") || command.includes("المفضلة")) {
      router.push("/favorites");
    } else if (command.includes("profile") || command.includes("الملف")) {
      router.push("/profile");
    } else if (command.includes("personalized") || command.includes("مخصصة")) {
      setActiveTab("personalized");
      speak(
        language === "ar" ? "التوصيات المخصصة" : "Personalized recommendations",
      );
    } else if (command.includes("trending") || command.includes("رائجة")) {
      setActiveTab("trending");
      speak(language === "ar" ? "الخدمات الرائجة" : "Trending services");
    } else if (command.includes("similar") || command.includes("مشابهة")) {
      setActiveTab("similar");
      speak(language === "ar" ? "خدمات مشابهة" : "Similar services");
    } else if (command.includes("recent") || command.includes("حديثة")) {
      setActiveTab("recent");
      speak(language === "ar" ? "شوهدت مؤخراً" : "Recently viewed");
    } else if (command.includes("refresh") || command.includes("تحديث")) {
      loadRecommendations();
      speak(
        language === "ar"
          ? "جاري تحديث التوصيات"
          : "Refreshing recommendations",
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
        ? "الأوامر المتاحة: الرئيسية، الخدمات، المفضلة، الملف الشخصي، مخصصة، رائجة، مشابهة، حديثة، تحديث، مساعدة"
        : "Available commands: home, services, favorites, profile, personalized, trending, similar, recent, refresh, help";
    setVoiceHelpVisible(true);
    speak(helpText);
    setTimeout(() => setVoiceHelpVisible(false), 5000);
  };

  const handleNumberSelection = (speech) => {
    const text = speech.toLowerCase().trim();
    const digitMatch = text.match(/\d+/);
    let selectedNumber = null;

    if (digitMatch) selectedNumber = parseInt(digitMatch[0]);

    const currentItems = getCurrentTabItems();
    if (
      selectedNumber &&
      selectedNumber >= 1 &&
      selectedNumber <= currentItems.length
    ) {
      const service = currentItems[selectedNumber - 1];
      speak(
        language === "ar"
          ? `جارٍ فتح ${service.name}`
          : `Opening ${service.name}`,
      );
      router.push(`/services/${service.id}`);
    } else {
      speak(language === "ar" ? "الرقم غير صحيح" : "Invalid number");
    }
  };

  /* ================= FEEDBACK ================= */
  const giveFeedback = async (serviceId, isPositive) => {
    setFeedbackGiven({ ...feedbackGiven, [serviceId]: isPositive });

    try {
      await api.post("/recommendations/feedback", {
        service_id: serviceId,
        feedback: isPositive ? "like" : "dislike",
      });

      const message =
        language === "ar"
          ? isPositive
            ? "شكراً لتقييمك الإيجابي"
            : "شكراً لملاحظاتك، سنحسن توصياتنا"
          : isPositive
            ? "Thanks for your positive feedback"
            : "Thanks for your feedback, we'll improve our recommendations";

      speak(message);
    } catch (error) {
      console.error("Feedback error:", error);
    }
  };

  /* ================= GET CURRENT TAB ITEMS ================= */
  const getCurrentTabItems = () => {
    switch (activeTab) {
      case "personalized":
        return personalized;
      case "trending":
        return trendingServices;
      case "similar":
        return similarServices;
      case "recent":
        return recentlyViewed;
      default:
        return personalized;
    }
  };

  const currentItems = getCurrentTabItems();

  /* ================= ANNOUNCE RECOMMENDATIONS ================= */
  const announceRecommendations = () => {
    const items = getCurrentTabItems();
    if (items.length === 0) {
      speak(
        language === "ar"
          ? "لا توجد توصيات حالياً"
          : "No recommendations available",
      );
      return;
    }

    let message =
      language === "ar"
        ? `لديك ${items.length} توصية في قسم ${getTabName()}: `
        : `You have ${items.length} recommendations in ${getTabName()}: `;

    items.slice(0, 5).forEach((item, idx) => {
      message += `${idx + 1}- ${item.name} في ${item.location}. `;
    });

    speak(message);
  };

  const getTabName = () => {
    const names = {
      personalized: language === "ar" ? "التوصيات المخصصة" : "Personalized",
      trending: language === "ar" ? "الخدمات الرائجة" : "Trending",
      similar: language === "ar" ? "خدمات مشابهة" : "Similar",
      recent: language === "ar" ? "شوهدت مؤخراً" : "Recently Viewed",
    };
    return names[activeTab];
  };

  /* ================= UI CLASSES ================= */
  const buttonBaseClass = `px-4 py-2 rounded-lg font-medium transition-all ${
    focusVisible ? "focus:outline-none focus:ring-4 focus:ring-blue-500" : ""
  } ${
    highContrast
      ? "bg-black text-yellow-300 border-2 border-yellow-300 hover:bg-yellow-300 hover:text-black"
      : "hover:bg-gray-100"
  }`;

  const activeTabClass = highContrast
    ? "bg-yellow-300 text-black"
    : "bg-blue-600 text-white";

  const cardClass = highContrast
    ? "bg-gray-900 border-2 border-yellow-300"
    : "bg-white";

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${highContrast ? "bg-black" : "bg-gray-50"}`}
      >
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className={largeText ? "text-xl" : "text-lg"}>
            {language === "ar"
              ? "جاري تحليل تفضيلاتك..."
              : "Analyzing your preferences..."}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            {language === "ar"
              ? "نقترح أفضل الخدمات لك"
              : "We're suggesting the best services for you"}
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
              <Sparkles size={32} className="text-purple-500" />
              <h1
                className={`${largeText ? "text-5xl" : "text-4xl"} font-bold`}
              >
                {language === "ar" ? "توصيات مخصصة" : "Recommendations"}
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
              <button onClick={loadRecommendations} className={buttonBaseClass}>
                <RefreshCw size={20} />
              </button>
              <button
                onClick={isListening ? stopVoice : startVoice}
                className={`${buttonBaseClass} ${isListening ? (highContrast ? "bg-yellow-300 text-black" : "bg-red-600 text-white") : ""}`}
              >
                {isListening ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
              <button
                onClick={isSpeaking ? stopSpeaking : announceRecommendations}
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
                  ? "قل: مخصصة، رائجة، مشابهة، حديثة، تحديث، مساعدة، أو رقم الخدمة"
                  : "Say: personalized, trending, similar, recent, refresh, help, or service number"}
              </p>
            </div>
          )}

          {/* AI Recommendation Banner */}
          <div
            className={`bg-gradient-to-r ${highContrast ? "from-black to-gray-900 border-2 border-yellow-300" : "from-purple-500 to-blue-500"} rounded-2xl p-6 text-white`}
          >
            <div className="flex items-center gap-4 flex-wrap">
              <Brain size={48} className="opacity-80" />
              <div className="flex-1">
                <h2
                  className={`${largeText ? "text-2xl" : "text-xl"} font-bold mb-2`}
                >
                  {language === "ar"
                    ? "توصيات ذكية مبنية على تفضيلاتك"
                    : "Smart recommendations based on your preferences"}
                </h2>
                <p className="opacity-90">
                  {language === "ar"
                    ? "نستخدم الذكاء الاصطناعي لتحليل اهتماماتك واقتراح الخدمات الأكثر ملاءمة لك"
                    : "We use AI to analyze your interests and suggest the most relevant services for you"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Zap size={20} />
                <span className="font-bold">AI Powered</span>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className={`${cardClass} rounded-xl p-4 text-center`}>
              <Sparkles className="mx-auto mb-2 text-purple-500" size={24} />
              <p className="text-2xl font-bold">{personalized.length}</p>
              <p className="text-sm opacity-75">
                {language === "ar" ? "توصيات مخصصة" : "Personalized"}
              </p>
            </div>
            <div className={`${cardClass} rounded-xl p-4 text-center`}>
              <Flame className="mx-auto mb-2 text-orange-500" size={24} />
              <p className="text-2xl font-bold">{trendingServices.length}</p>
              <p className="text-sm opacity-75">
                {language === "ar" ? "خدمات رائجة" : "Trending"}
              </p>
            </div>
            <div className={`${cardClass} rounded-xl p-4 text-center`}>
              <Target className="mx-auto mb-2 text-green-500" size={24} />
              <p className="text-2xl font-bold">{similarServices.length}</p>
              <p className="text-sm opacity-75">
                {language === "ar" ? "خدمات مشابهة" : "Similar"}
              </p>
            </div>
            <div className={`${cardClass} rounded-xl p-4 text-center`}>
              <Clock className="mx-auto mb-2 text-blue-500" size={24} />
              <p className="text-2xl font-bold">{recentlyViewed.length}</p>
              <p className="text-sm opacity-75">
                {language === "ar" ? "شوهدت مؤخراً" : "Recent"}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b pb-2">
            <button
              onClick={() => setActiveTab("personalized")}
              className={`px-6 py-3 rounded-lg flex items-center gap-2 ${activeTab === "personalized" ? activeTabClass : buttonBaseClass}`}
            >
              <Brain size={18} />{" "}
              {language === "ar" ? "مخصصة لك" : "Personalized"}
            </button>
            <button
              onClick={() => setActiveTab("trending")}
              className={`px-6 py-3 rounded-lg flex items-center gap-2 ${activeTab === "trending" ? activeTabClass : buttonBaseClass}`}
            >
              <Flame size={18} />{" "}
              {language === "ar" ? "الأكثر طلباً" : "Trending"}
            </button>
            <button
              onClick={() => setActiveTab("similar")}
              className={`px-6 py-3 rounded-lg flex items-center gap-2 ${activeTab === "similar" ? activeTabClass : buttonBaseClass}`}
            >
              <Target size={18} />{" "}
              {language === "ar" ? "مشابهة لاهتماماتك" : "Similar"}
            </button>
            <button
              onClick={() => setActiveTab("recent")}
              className={`px-6 py-3 rounded-lg flex items-center gap-2 ${activeTab === "recent" ? activeTabClass : buttonBaseClass}`}
            >
              <Clock size={18} />{" "}
              {language === "ar" ? "شوهدت مؤخراً" : "Recent"}
            </button>
          </div>

          {/* Empty State */}
          {currentItems.length === 0 && (
            <div className={`${cardClass} rounded-2xl p-12 text-center`}>
              <Sparkles size={64} className="mx-auto text-gray-300 mb-4" />
              <h2
                className={`${largeText ? "text-2xl" : "text-xl"} font-bold mb-2`}
              >
                {language === "ar"
                  ? "لا توجد توصيات حالياً"
                  : "No recommendations yet"}
              </h2>
              <p className="text-gray-500 mb-6">
                {language === "ar"
                  ? "استخدم الخدمات لتحصل على توصيات مخصصة"
                  : "Use services to get personalized recommendations"}
              </p>
              <Link
                href="/services"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {language === "ar" ? "استعرض الخدمات" : "Browse Services"}
              </Link>
            </div>
          )}

          {/* Recommendations Grid/List */}
          {currentItems.length > 0 && (
            <>
              <div className="flex justify-between items-center">
                <p className="opacity-75">
                  {language === "ar"
                    ? `عرض ${currentItems.length} توصية`
                    : `Showing ${currentItems.length} recommendations`}
                </p>
                {activeTab === "personalized" && (
                  <div className="flex items-center gap-2 text-sm opacity-75">
                    <TrendingUp size={14} />
                    <span>
                      {language === "ar"
                        ? "بناءً على سجل استخدامك"
                        : "Based on your usage history"}
                    </span>
                  </div>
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
                    className={`${cardClass} rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition relative group ${viewMode === "list" ? "flex flex-col md:flex-row" : ""}`}
                  >
                    {/* Match Score Badge */}
                    {item.score && activeTab === "personalized" && (
                      <div className="absolute top-2 left-2 z-10">
                        <div
                          className={`${highContrast ? "bg-yellow-300 text-black" : "bg-gradient-to-r from-purple-500 to-blue-500"} text-white rounded-full px-3 py-1 text-xs font-bold shadow-lg`}
                        >
                          {item.score}% {language === "ar" ? "متطابق" : "Match"}
                        </div>
                      </div>
                    )}

                    {/* Trending Badge */}
                    {activeTab === "trending" && index < 3 && (
                      <div className="absolute top-2 left-2 z-10">
                        <div className="bg-orange-500 text-white rounded-full px-3 py-1 text-xs font-bold flex items-center gap-1">
                          <Crown size={12} /> #{index + 1}{" "}
                          {language === "ar" ? "الأكثر طلباً" : "Trending"}
                        </div>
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
                        className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs ${highContrast ? "bg-yellow-300 text-black" : "bg-black/50 text-white"}`}
                      >
                        #{index + 1}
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
                        <button
                          onClick={() => giveFeedback(item.id, true)}
                          className={`p-2 rounded-full transition ${feedbackGiven[item.id] === true ? "text-green-500" : "text-gray-400 hover:text-green-500"}`}
                        >
                          <ThumbsUp size={18} />
                        </button>
                      </div>

                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {item.description}
                      </p>

                      {/* Reason Badge */}
                      {item.reason && (
                        <div className="mb-3">
                          <span
                            className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full ${highContrast ? "bg-yellow-300 text-black" : "bg-purple-100 text-purple-600"}`}
                          >
                            <Info size={12} />
                            {item.reason}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star size={16} fill="currentColor" />
                          <span className="font-medium">{item.rating}</span>
                          <span className="text-gray-400 text-xs">
                            ({item.reviews})
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => giveFeedback(item.id, false)}
                            className={`p-2 rounded-full transition ${feedbackGiven[item.id] === false ? "text-red-500" : "text-gray-400 hover:text-red-500"}`}
                          >
                            <ThumbsDown size={18} />
                          </button>
                          <Link
                            href={`/services/${item.id}`}
                            className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                          >
                            {language === "ar" ? "التفاصيل ←" : "Details →"}
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Refresh Button */}
              <div className="flex justify-center pt-4">
                <button
                  onClick={loadRecommendations}
                  className={`${buttonBaseClass} flex items-center gap-2`}
                >
                  <RefreshCw size={18} />
                  {language === "ar"
                    ? "تحديث التوصيات"
                    : "Refresh Recommendations"}
                </button>
              </div>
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
