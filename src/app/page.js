"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Home,
  Compass,
  Heart,
  User,
  Settings,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Search,
  MapPin,
  Calendar,
  Star,
  ArrowRight,
  ChevronLeft,
  Bell,
  BookOpen,
  Headphones,
  Braces,
  Accessibility,
  Globe,
  MessageCircle,
  Phone,
  Mail,
  HelpCircle,
  X,
  Menu,
  ChevronDown,
  Sparkles,
  TrendingUp,
  Clock,
  Award,
} from "lucide-react";
import api from "@/lib/api";

export default function HomePage() {
  const router = useRouter();

  const [language, setLanguage] = useState("ar");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [greeting, setGreeting] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [loading, setLoading] = useState(true);
  const [featuredServices, setFeaturedServices] = useState([]);
  const [trendingServices, setTrendingServices] = useState([]);
  const [recentServices, setRecentServices] = useState([]);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalServices: 0,
    totalUsers: 0,
    totalBookings: 0,
  });

  const recognitionRef = useRef(null);
  const mainRef = useRef(null);
  const searchInputRef = useRef(null);

  // API URL
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://smart-assistant-production.up.railway.app/api";

  /* ================= LOAD DATA FROM API ================= */
  const loadHomeData = async () => {
    setLoading(true);
    try {
      // Load featured services
      const featuredResponse = await api.get("/services/featured");
      setFeaturedServices(
        featuredResponse.data.data || featuredResponse.data || [],
      );

      // Load trending services
      const trendingResponse = await api.get("/recommendations/trending");
      setTrendingServices(
        trendingResponse.data.data || trendingResponse.data || [],
      );

      // Load statistics
      const statsResponse = await api.get("/statistics");
      if (statsResponse.data) {
        setStats(statsResponse.data);
      }

      // Load user data if logged in
      const token = localStorage.getItem("auth_token");
      if (token) {
        const userResponse = await api.get("/profile");
        setUser(userResponse.data);

        // Load recent services based on user history
        const recentResponse = await api.get("/recommendations/recent");
        setRecentServices(
          recentResponse.data.data || recentResponse.data || [],
        );
      }
    } catch (error) {
      console.error("Error loading home data:", error);
      // Fallback data
      setFeaturedServices([
        {
          id: 1,
          name:
            language === "ar"
              ? "مركز التنقل بالرياض"
              : "Riyadh Mobility Center",
          description:
            language === "ar" ? "تدريب التنقل للمكفوفين" : "Mobility training",
          location: "Riyadh",
          rating: 4.8,
          image: "https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0",
        },
        {
          id: 2,
          name: language === "ar" ? "مركز تعلم برايل" : "Braille Learning Hub",
          description: language === "ar" ? "تعليم برايل" : "Braille education",
          location: "Jeddah",
          rating: 4.9,
          image: "https://images.unsplash.com/photo-1510936111840-65e151ad71bb",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  /* ================= LOAD USER FROM STORAGE ================= */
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

    if (savedLang) setLanguage(savedLang);
    if (savedContrast) setHighContrast(savedContrast === "true");
    if (savedTextSize) setLargeText(savedTextSize === "true");

    updateGreeting();
    const timer = setInterval(updateGreeting, 60000);

    // Load data
    loadHomeData();

    return () => clearInterval(timer);
  }, [language]);

  // Update greeting based on time
  const updateGreeting = () => {
    const hour = new Date().getHours();
    if (language === "ar") {
      if (hour < 12) setGreeting("صباح الخير");
      else if (hour < 17) setGreeting("مساء الخير");
      else setGreeting("مساء الخير");
    } else {
      if (hour < 12) setGreeting("Good Morning");
      else if (hour < 17) setGreeting("Good Afternoon");
      else setGreeting("Good Evening");
    }
  };

  // Text to speech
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
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript.toLowerCase();

      if (command.includes("services") || command.includes("الخدمات")) {
        router.push("/services");
      } else if (command.includes("favorites") || command.includes("المفضلة")) {
        router.push("/favorites");
      } else if (command.includes("profile") || command.includes("الملف")) {
        router.push("/profile");
      } else if (
        command.includes("settings") ||
        command.includes("الإعدادات")
      ) {
        router.push("/profile?tab=settings");
      } else if (command.includes("search") || command.includes("بحث")) {
        setShowSearch(true);
        setTimeout(() => searchInputRef.current?.focus(), 500);
      } else if (command.includes("home") || command.includes("الرئيسية")) {
        router.push("/");
      } else if (
        command.includes("recommendations") ||
        command.includes("توصيات")
      ) {
        router.push("/recommendations");
      } else if (command.includes("help") || command.includes("مساعدة")) {
        document
          .getElementById("help-section")
          ?.scrollIntoView({ behavior: "smooth" });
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

  // UI Classes
  const buttonClass = `p-2 rounded-lg transition-all ${
    highContrast
      ? "bg-black text-yellow-300 border-2 border-yellow-300 hover:bg-yellow-300 hover:text-black focus:outline-none focus:ring-2 focus:ring-yellow-300"
      : "hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
  }`;

  const cardClass = highContrast
    ? "bg-gray-900 border-2 border-yellow-300"
    : "bg-white shadow-md";

  // Quick actions
  const quickActions = [
    {
      id: 1,
      name: language === "ar" ? "الخدمات" : "Services",
      icon: Compass,
      path: "/services",
      color: "blue",
    },
    {
      id: 2,
      name: language === "ar" ? "المفضلة" : "Favorites",
      icon: Heart,
      path: "/favorites",
      color: "red",
    },
    {
      id: 3,
      name: language === "ar" ? "الملف الشخصي" : "Profile",
      icon: User,
      path: "/profile",
      color: "green",
    },
    {
      id: 4,
      name: language === "ar" ? "توصيات" : "Recommendations",
      icon: Sparkles,
      path: "/recommendations",
      color: "purple",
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
            {language === "ar" ? "جاري تحميل الصفحة..." : "Loading page..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div dir={language === "ar" ? "rtl" : "ltr"}>
      {/* Skip to main content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded"
      >
        {language === "ar"
          ? "تخطي إلى المحتوى الرئيسي"
          : "Skip to main content"}
      </a>

      <main
        ref={mainRef}
        id="main-content"
        className={`min-h-screen transition-colors duration-300 ${
          highContrast ? "bg-black text-yellow-300" : "bg-gray-50"
        }`}
      >
   

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
          {/* Welcome Section */}
          <section className="text-center">
            <h1
              className={`${largeText ? "text-5xl md:text-6xl" : "text-4xl md:text-5xl"} font-bold mb-4`}
            >
              {greeting}! {user?.name ? user.name.split(" ")[0] : ""}
            </h1>
            <p
              className={`${largeText ? "text-xl" : "text-lg"} opacity-75 max-w-2xl mx-auto`}
            >
              {language === "ar"
                ? "مرحباً بك في منصة الخدمات المتكاملة للأشخاص ذوي الإعاقة"
                : "Welcome to the integrated services platform for people with disabilities"}
            </p>
          </section>

          {/* Quick Actions */}
          <section>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickActions.map((action) => {
                const Icon = action.icon;
                const colors = {
                  blue: "bg-blue-50 text-blue-600",
                  red: "bg-red-50 text-red-600",
                  green: "bg-green-50 text-green-600",
                  purple: "bg-purple-50 text-purple-600",
                };
                return (
                  <Link
                    key={action.id}
                    href={action.path}
                    className={`${cardClass} p-6 rounded-xl text-center hover:shadow-lg transition-all transform hover:-translate-y-1`}
                  >
                    <div
                      className={`w-12 h-12 ${colors[action.color]} rounded-full flex items-center justify-center mx-auto mb-3`}
                    >
                      <Icon size={24} />
                    </div>
                    <span className="font-semibold">{action.name}</span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`${cardClass} rounded-xl p-4 text-center`}>
              <div className="text-3xl font-bold text-blue-600">
                {stats.totalServices || 150}+
              </div>
              <div className="text-sm opacity-75">
                {language === "ar" ? "خدمة متاحة" : "Services Available"}
              </div>
            </div>
            <div className={`${cardClass} rounded-xl p-4 text-center`}>
              <div className="text-3xl font-bold text-green-600">
                {stats.totalUsers || 1200}+
              </div>
              <div className="text-sm opacity-75">
                {language === "ar" ? "مستخدم" : "Users"}
              </div>
            </div>
            <div className={`${cardClass} rounded-xl p-4 text-center`}>
              <div className="text-3xl font-bold text-purple-600">
                {stats.totalBookings || 5000}+
              </div>
              <div className="text-sm opacity-75">
                {language === "ar" ? "حجز مكتمل" : "Bookings Completed"}
              </div>
            </div>
          </div>

          {/* Featured Services */}
          <section aria-labelledby="featured-title">
            <div className="flex items-center justify-between mb-6">
              <h2
                id="featured-title"
                className={`${largeText ? "text-2xl" : "text-xl"} font-bold flex items-center gap-2`}
              >
                <Star size={20} className="text-yellow-500" />
                {language === "ar" ? "خدمات مميزة" : "Featured Services"}
              </h2>
              <Link
                href="/services"
                className={`flex items-center gap-2 ${highContrast ? "text-yellow-300 hover:underline" : "text-blue-600 hover:text-blue-700"}`}
              >
                <span>{language === "ar" ? "عرض الكل" : "View all"}</span>
                <ArrowRight
                  size={18}
                  className={language === "ar" ? "rotate-180" : ""}
                />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredServices.slice(0, 3).map((service) => (
                <Link
                  key={service.id}
                  href={`/services/${service.id}`}
                  className={`${cardClass} rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1`}
                >
                  <div className="h-48">
                    <img
                      src={service.image}
                      alt={service.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3
                      className={`font-semibold mb-2 ${largeText ? "text-xl" : "text-lg"}`}
                    >
                      {service.name}
                    </h3>
                    <p
                      className={`${largeText ? "text-base" : "text-sm"} opacity-75 mb-3`}
                    >
                      {service.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-sm">
                        <MapPin size={14} />
                        <span>{service.location}</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <Star
                          size={14}
                          className="text-yellow-500 fill-current"
                        />
                        <span>{service.rating}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Trending Services */}
          {trendingServices.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2
                  className={`${largeText ? "text-2xl" : "text-xl"} font-bold flex items-center gap-2`}
                >
                  <TrendingUp size={20} className="text-orange-500" />
                  {language === "ar" ? "الأكثر طلباً" : "Trending Services"}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {trendingServices.slice(0, 3).map((service, idx) => (
                  <Link
                    key={service.id}
                    href={`/services/${service.id}`}
                    className={`${cardClass} rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all`}
                  >
                    <div className="relative h-48">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2 bg-orange-500 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                        <Award size={12} /> #{idx + 1}
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold">{service.name}</h3>
                      <p className="text-sm opacity-75 mt-1">
                        {service.location}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Help Section */}
          <section id="help-section" className={`${cardClass} rounded-xl p-6`}>
            <h2
              className={`${largeText ? "text-2xl" : "text-xl"} font-bold mb-6`}
            >
              {language === "ar" ? "المساعدة والدعم" : "Help & Support"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={() =>
                  speak(
                    language === "ar"
                      ? "الأسئلة الشائعة"
                      : "Frequently asked questions",
                  )
                }
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${highContrast ? "hover:bg-yellow-300 hover:text-black" : "hover:bg-gray-100"}`}
              >
                <HelpCircle
                  className={highContrast ? "" : "text-blue-600"}
                  size={24}
                />
                <span>{language === "ar" ? "الأسئلة الشائعة" : "FAQ"}</span>
              </button>
              <button
                onClick={() =>
                  speak(language === "ar" ? "الدردشة المباشرة" : "Live chat")
                }
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${highContrast ? "hover:bg-yellow-300 hover:text-black" : "hover:bg-gray-100"}`}
              >
                <MessageCircle
                  className={highContrast ? "" : "text-green-600"}
                  size={24}
                />
                <span>{language === "ar" ? "الدردشة" : "Live Chat"}</span>
              </button>
              <button
                onClick={() =>
                  speak(language === "ar" ? "اتصل بنا" : "Call us")
                }
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${highContrast ? "hover:bg-yellow-300 hover:text-black" : "hover:bg-gray-100"}`}
              >
                <Phone
                  className={highContrast ? "" : "text-purple-600"}
                  size={24}
                />
                <span>{language === "ar" ? "اتصال" : "Call"}</span>
              </button>
              <button
                onClick={() =>
                  speak(language === "ar" ? "البريد الإلكتروني" : "Email")
                }
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${highContrast ? "hover:bg-yellow-300 hover:text-black" : "hover:bg-gray-100"}`}
              >
                <Mail
                  className={highContrast ? "" : "text-red-600"}
                  size={24}
                />
                <span>{language === "ar" ? "بريد" : "Email"}</span>
              </button>
            </div>
          </section>

          {/* Accessibility Tips */}
          <section className="text-center p-4">
            <p className={`${largeText ? "text-lg" : "text-base"} opacity-75`}>
              {language === "ar"
                ? "يمكنك استخدام الأوامر الصوتية للتنقل في الموقع"
                : "You can use voice commands to navigate the website"}
            </p>
            <div className="flex justify-center gap-4 mt-2 flex-wrap">
              <kbd
                className={`px-2 py-1 rounded ${highContrast ? "bg-yellow-300 text-black" : "bg-gray-200"}`}
              >
                {language === "ar" ? "الخدمات" : "Say 'Services'"}
              </kbd>
              <kbd
                className={`px-2 py-1 rounded ${highContrast ? "bg-yellow-300 text-black" : "bg-gray-200"}`}
              >
                {language === "ar" ? "المفضلة" : "Say 'Favorites'"}
              </kbd>
              <kbd
                className={`px-2 py-1 rounded ${highContrast ? "bg-yellow-300 text-black" : "bg-gray-200"}`}
              >
                {language === "ar" ? "توصيات" : "Say 'Recommendations'"}
              </kbd>
            </div>
          </section>
        </div>

        {/* Voice Command Indicator */}
        {isListening && (
          <div
            className={`fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 p-4 rounded-lg shadow-lg z-50 transition-all ${highContrast ? "bg-yellow-300 text-black" : "bg-blue-600 text-white"}`}
            role="status"
            aria-live="polite"
          >
            <div className="flex items-center gap-3">
              <Mic className="animate-pulse" size={20} />
              <span className="flex-1">
                {language === "ar"
                  ? "الميكروفون نشط... قل أمراً"
                  : "Microphone active... Say a command"}
              </span>
              <button
                onClick={stopVoice}
                className="p-1 hover:bg-white/20 rounded"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
