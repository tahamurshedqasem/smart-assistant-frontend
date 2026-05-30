"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Menu,
  X,
  Mic,
  MicOff,
  Home,
  Settings,
  Heart,
  User,
  LogIn,
  UserPlus,
  LogOut,
  AArrowUp,
  AArrowDown,
  Volume2,
  VolumeX,
  Accessibility,
  Sun,
  Moon,
  Eye,
  EyeOff,
  Navigation,
  HelpCircle,
} from "lucide-react";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const recognitionRef = useRef(null);
  const menuRef = useRef(null);
  const skipLinkRef = useRef(null);

  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [hasAskedMic, setHasAskedMic] = useState(false);
  const [textSize, setTextSize] = useState(16);
  const [highContrast, setHighContrast] = useState(false);
  const [screenReaderMode, setScreenReaderMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showAccessibilityMenu, setShowAccessibilityMenu] = useState(false);
  const [voiceCommandHint, setVoiceCommandHint] = useState("");
  const [focusVisible, setFocusVisible] = useState(false);

  // Local token check as backup
  const [hasToken, setHasToken] = useState(false);

  // Check if user is logged in via NextAuth session
  const isLoggedIn = status === "authenticated";
  const isLoading = status === "loading";
  const user = session?.user;

  // Check local storage for token (backup method)
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    setHasToken(!!token);
  }, []);

  // Determine if user is authenticated (either session or token)
  const isAuthenticated = isLoggedIn || hasToken;

  /* ================= Accessibility Settings ================= */

  useEffect(() => {
    // Load saved preferences
    const savedContrast = localStorage.getItem("highContrast");
    const savedTextSize = localStorage.getItem("textSize");
    const savedScreenReader = localStorage.getItem("screenReaderMode");

    if (savedContrast) setHighContrast(savedContrast === "true");
    if (savedTextSize) setTextSize(parseInt(savedTextSize));
    if (savedScreenReader) setScreenReaderMode(savedScreenReader === "true");
  }, []);

  useEffect(() => {
    document.documentElement.style.fontSize = `${textSize}px`;
    localStorage.setItem("textSize", textSize.toString());
  }, [textSize]);

  useEffect(() => {
    localStorage.setItem("highContrast", highContrast);
    if (highContrast) {
      document.body.classList.add("high-contrast");
    } else {
      document.body.classList.remove("high-contrast");
    }
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem("screenReaderMode", screenReaderMode);
    if (screenReaderMode) {
      document.body.classList.add("screen-reader-mode");
      announceForScreenReader(
        language === "ar"
          ? "تم تفعيل وضع قارئ الشاشة"
          : "Screen reader mode activated",
      );
    } else {
      document.body.classList.remove("screen-reader-mode");
    }
  }, [screenReaderMode, language]);

  /* ================= Screen Reader Announcements ================= */

  const announceForScreenReader = (message) => {
    const announcer = document.getElementById("sr-announcer");
    if (announcer) {
      announcer.textContent = message;
      setTimeout(() => {
        announcer.textContent = "";
      }, 1000);
    }
  };

  /* ================= Text Size ================= */

  const increaseText = () => {
    if (textSize < 24) {
      setTextSize(textSize + 2);
      announceForScreenReader(
        language === "ar"
          ? `حجم النص ${textSize + 2} بكسل`
          : `Text size ${textSize + 2} pixels`,
      );
    }
  };

  const decreaseText = () => {
    if (textSize > 12) {
      setTextSize(textSize - 2);
      announceForScreenReader(
        language === "ar"
          ? `حجم النص ${textSize - 2} بكسل`
          : `Text size ${textSize - 2} pixels`,
      );
    }
  };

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

  /* ================= Speak ================= */

  const speak = (text, langCode = "en", callback = null) => {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode === "ar" ? "ar-SA" : "en-US";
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

  /* ================= Voice Navigation ================= */

  const stopVoiceNavigation = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
    announceForScreenReader(
      language === "ar" ? "تم إيقاف الأوامر الصوتية" : "Voice commands stopped",
    );
  };

  const startVoiceNavigation = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      speak(
        language === "ar"
          ? "المتصفح لا يدعم الأوامر الصوتية"
          : "Browser doesn't support voice commands",
        language,
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === "ar" ? "ar-SA" : "en-US";
      recognition.continuous = true;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceCommandHint(
          language === "ar"
            ? "الميكروفون نشط. قل: الصفحة الرئيسية، الخدمات، المفضلة، الملف الشخصي، أو أوقف الميكروفون"
            : "Microphone active. Say: home, services, favorites, profile, or stop microphone",
        );
        speak(
          language === "ar"
            ? "الأوامر الصوتية نشطة. يمكنك قول الصفحة الرئيسية، الخدمات، المفضلة، أو الملف الشخصي"
            : "Voice commands active. You can say home, services, favorites, or profile",
          language,
        );
      };

      recognition.onerror = (event) => {
        console.error("Recognition error:", event.error);
        setIsListening(false);
        setVoiceCommandHint(
          language === "ar"
            ? "حدث خطأ في التعرف الصوتي"
            : "Voice recognition error",
        );
      };

      recognition.onend = () => {
        if (isListening) {
          // Restart if it stopped unexpectedly but we're still in listening mode
          recognition.start();
        } else {
          setIsListening(false);
        }
      };

      recognition.onresult = (event) => {
        const command = event.results[event.results.length - 1][0].transcript
          .toLowerCase()
          .trim();

        console.log("Voice command:", command);

        const routes = {
          "/": ["home", "الرئيسية", "الصفحة الرئيسية"],
          "/services": ["services", "الخدمات"],
          "/favorites": ["favorites", "المفضلة"],
          "/profile": ["profile", "الملف الشخصي"],
          "/login": ["login", "تسجيل الدخول"],
          "/signup": ["signup", "إنشاء حساب"],
        };

        for (let path in routes) {
          if (routes[path].some((k) => command.includes(k))) {
            router.push(path);
            speak(
              language === "ar"
                ? `جارٍ الانتقال إلى ${routes[path][0]}`
                : `Navigating to ${routes[path][0]}`,
              language,
            );
            announceForScreenReader(
              language === "ar"
                ? `تم الانتقال إلى ${routes[path][0]}`
                : `Navigated to ${routes[path][0]}`,
            );
            break;
          }
        }

        if (
          command.includes("stop") ||
          command.includes("اغلق") ||
          command.includes("close") ||
          command.includes("إيقاف")
        ) {
          stopVoiceNavigation();
        }

        if (command.includes("help") || command.includes("مساعدة")) {
          showVoiceHelp();
        }

        if (command.includes("contrast") || command.includes("تباين")) {
          setHighContrast(!highContrast);
          speak(
            language === "ar"
              ? `تم ${!highContrast ? "تفعيل" : "إلغاء"} وضع التباين العالي`
              : `High contrast ${!highContrast ? "enabled" : "disabled"}`,
            language,
          );
        }

        if (command.includes("text") || command.includes("نص")) {
          if (command.includes("big") || command.includes("كبير")) {
            increaseText();
          } else if (command.includes("small") || command.includes("صغير")) {
            decreaseText();
          }
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (error) {
      console.error("Voice navigation error:", error);
      setIsListening(false);
    }
  };

  const showVoiceHelp = () => {
    const helpText =
      language === "ar"
        ? "الأوامر المتاحة: الصفحة الرئيسية، الخدمات، المفضلة، الملف الشخصي، تسجيل الدخول، إنشاء حساب، تكبير النص، تصغير النص، التباين العالي، وإيقاف الميكروفون"
        : "Available commands: home, services, favorites, profile, login, signup, increase text, decrease text, high contrast, and stop microphone";

    speak(helpText, language);
  };

  /* ================= Language Selection ================= */

  const askLanguageOnce = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setLanguage("en");
      localStorage.setItem("assistantLang", "en");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const response = event.results[0][0].transcript.toLowerCase();
      if (response.includes("arabic") || response.includes("عربي")) {
        localStorage.setItem("assistantLang", "ar");
        setLanguage("ar");
        announceForScreenReader("تم اختيار اللغة العربية");
      } else {
        localStorage.setItem("assistantLang", "en");
        setLanguage("en");
        announceForScreenReader("English selected");
      }
    };

    recognition.onerror = () => {
      // Fallback to English if voice fails
      setLanguage("en");
      localStorage.setItem("assistantLang", "en");
    };

    speak(
      "Welcome! Do you want Arabic or English? Please say Arabic or English",
      "en",
      () => recognition.start(),
    );
  };

  useEffect(() => {
    const savedLang = localStorage.getItem("assistantLang");
    if (!savedLang) {
      askLanguageOnce();
    } else {
      setLanguage(savedLang);
    }
  }, []);

  /* ================= Microphone Preference ================= */

  const askMicPreference = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const pageName = pathname.replace("/", "") || "home";
    const pageNameAr =
      {
        home: "الرئيسية",
        services: "الخدمات",
        favorites: "المفضلة",
        profile: "الملف الشخصي",
      }[pageName] || pageName;

    const recognition = new SpeechRecognition();
    recognition.lang = language === "ar" ? "ar-SA" : "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognitionRef.current = recognition;

    recognition.onresult = (event) => {
      const response = event.results[0][0].transcript.toLowerCase().trim();

      if (
        response.includes("open") ||
        response.includes("افتح") ||
        response.includes("تشغيل") ||
        response.includes("yes") ||
        response.includes("نعم")
      ) {
        recognition.stop();
        speak(
          language === "ar" ? "تم تشغيل المايكروفون" : "Microphone activated",
          language,
          () => {
            setTimeout(() => startVoiceNavigation(), 500);
          },
        );
      } else {
        recognition.stop();
        speak(
          language === "ar"
            ? "تم إبقاء المايكروفون مغلقاً. يمكنك تفعيله لاحقاً من أيقونة الميكروفون"
            : "Microphone remains closed. You can activate it later from the microphone icon",
          language,
        );
        stopVoiceNavigation();
      }
    };

    recognition.onerror = () => {
      // Don't start voice navigation if preference not given
      stopVoiceNavigation();
    };

    const promptText =
      language === "ar"
        ? `أنت الآن في صفحة ${pageNameAr}. هل تريد تشغيل المايكروفون للأوامر الصوتية؟ قل نعم أو لا`
        : `You are in ${pageName} page. Do you want to enable voice commands? Say yes or no`;

    speak(promptText, language, () => recognition.start());
  };

  useEffect(() => {
    if (!language || hasAskedMic || !pathname) return;

    // Small delay to ensure page is loaded
    const timer = setTimeout(() => {
      askMicPreference();
      setHasAskedMic(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, [language, pathname, hasAskedMic]);

  /* ================= Mobile Menu Keyboard Trap ================= */

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && isMobileOpen) {
        setIsMobileOpen(false);
        announceForScreenReader(
          language === "ar" ? "تم إغلاق القائمة" : "Menu closed",
        );
      }
    };

    const handleClickOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        isMobileOpen
      ) {
        setIsMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMobileOpen, language]);

  /* ================= Handle Logout ================= */

  const handleLogout = async () => {
    // Clear local storage
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
    localStorage.removeItem("favorites");

    // Sign out using NextAuth
    await signOut({ redirect: true, callbackUrl: "/login" });

    announceForScreenReader(
      language === "ar" ? "تم تسجيل الخروج" : "Logged out",
    );
  };

  /* ================= Links ================= */

  const links = [
    {
      name: language === "ar" ? "الرئيسية" : "Home",
      href: "/",
      icon: Home,
      arName: "الرئيسية",
    },
    {
      name: language === "ar" ? "الخدمات" : "Services",
      href: "/services",
      icon: Settings,
      arName: "الخدمات",
    },
    {
      name: language === "ar" ? "المفضلة" : "Favorites",
      href: "/favorites",
      icon: Heart,
      arName: "المفضلة",
    },
    {
      name: language === "ar" ? "الملف الشخصي" : "Profile",
      href: "/profile",
      icon: User,
      arName: "الملف الشخصي",
    },
  ];

  /* ================= UI Classes ================= */

  const buttonBaseClass = `p-2 rounded-lg transition-all duration-200 ${
    focusVisible
      ? "focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-offset-2"
      : ""
  } ${
    highContrast
      ? "bg-black text-yellow-300 border-2 border-yellow-300 hover:bg-yellow-300 hover:text-black"
      : "hover:bg-gray-100"
  }`;

  const activeLinkClass = highContrast
    ? "bg-yellow-300 text-black"
    : "bg-blue-100 text-blue-600";

  const inactiveLinkClass = highContrast
    ? "text-yellow-300 hover:bg-yellow-300 hover:text-black"
    : "text-gray-600 hover:bg-gray-100 hover:text-blue-600";

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="text-2xl font-bold text-blue-600">
            Smart Assistant
          </div>
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </header>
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
      ></div>

      {/* Skip to main content link */}
      <a
        ref={skipLinkRef}
        href="#main-content"
        className={`skip-link ${focusVisible ? "focus:top-4" : ""}`}
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        {language === "ar"
          ? "تخطي إلى المحتوى الرئيسي"
          : "Skip to main content"}
      </a>

      <header className="sticky top-0 z-50" role="banner">
        <nav
          className={`${highContrast ? "bg-black border-yellow-300" : "bg-white/90 backdrop-blur-md border-b"} shadow-sm`}
          aria-label={
            language === "ar" ? "القائمة الرئيسية" : "Main navigation"
          }
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            {/* Logo */}
            <Link
              href="/"
              className={`text-2xl font-bold ${highContrast ? "text-yellow-300" : "text-blue-600"} focus:outline-none focus:ring-4 focus:ring-blue-500 rounded-lg px-2`}
              aria-label={language === "ar" ? "الصفحة الرئيسية" : "Home page"}
              onClick={() =>
                announceForScreenReader(
                  language === "ar" ? "الصفحة الرئيسية" : "Home page",
                )
              }
            >
              <span aria-hidden="true">Smart Assistant</span>
              <span className="sr-only">
                {language === "ar" ? "الصفحة الرئيسية" : "Home page"}
              </span>
            </Link>

            {/* Desktop Links */}
            <div className="hidden md:flex items-center gap-1" role="menubar">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    role="menuitem"
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                      isActive ? activeLinkClass : inactiveLinkClass
                    } ${focusVisible ? "focus:outline-none focus:ring-4 focus:ring-blue-500" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    aria-label={link.name}
                    onClick={() => {
                      announceForScreenReader(
                        language === "ar"
                          ? `الانتقال إلى ${link.arName}`
                          : `Navigating to ${link.name}`,
                      );
                      setIsMobileOpen(false);
                    }}
                  >
                    <Icon size={20} aria-hidden="true" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Right Side - Desktop */}
            <div className="hidden md:flex items-center gap-2">
              {/* Accessibility Menu */}
              <div className="relative">
                <button
                  onClick={() =>
                    setShowAccessibilityMenu(!showAccessibilityMenu)
                  }
                  className={buttonBaseClass}
                  aria-label={
                    language === "ar"
                      ? "قائمة إمكانية الوصول"
                      : "Accessibility menu"
                  }
                  aria-expanded={showAccessibilityMenu}
                  aria-haspopup="true"
                >
                  <Accessibility size={20} />
                </button>

                {showAccessibilityMenu && (
                  <div
                    className={`absolute right-0 mt-2 w-64 rounded-lg shadow-lg ${
                      highContrast
                        ? "bg-black border-2 border-yellow-300"
                        : "bg-white border"
                    } p-4 z-50`}
                    role="menu"
                    aria-label={
                      language === "ar"
                        ? "خيارات إمكانية الوصول"
                        : "Accessibility options"
                    }
                  >
                    <div className="space-y-3">
                      <button
                        onClick={() => {
                          setHighContrast(!highContrast);
                          setShowAccessibilityMenu(false);
                        }}
                        className={`w-full flex items-center gap-2 p-2 rounded ${buttonBaseClass}`}
                        role="menuitem"
                      >
                        {highContrast ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                        <span>
                          {language === "ar"
                            ? highContrast
                              ? "إلغاء التباين العالي"
                              : "تفعيل التباين العالي"
                            : highContrast
                              ? "Disable high contrast"
                              : "Enable high contrast"}
                        </span>
                      </button>

                      <button
                        onClick={() => {
                          setScreenReaderMode(!screenReaderMode);
                          setShowAccessibilityMenu(false);
                        }}
                        className={`w-full flex items-center gap-2 p-2 rounded ${buttonBaseClass}`}
                        role="menuitem"
                      >
                        {screenReaderMode ? (
                          <VolumeX size={18} />
                        ) : (
                          <Volume2 size={18} />
                        )}
                        <span>
                          {language === "ar"
                            ? screenReaderMode
                              ? "إلغاء وضع القارئ"
                              : "تفعيل وضع القارئ"
                            : screenReaderMode
                              ? "Disable reader mode"
                              : "Enable reader mode"}
                        </span>
                      </button>

                      <button
                        onClick={showVoiceHelp}
                        className={`w-full flex items-center gap-2 p-2 rounded ${buttonBaseClass}`}
                        role="menuitem"
                      >
                        <HelpCircle size={18} />
                        <span>
                          {language === "ar"
                            ? "مساعدة الأوامر الصوتية"
                            : "Voice help"}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Text Size Controls */}
              <button
                onClick={increaseText}
                className={buttonBaseClass}
                aria-label={
                  language === "ar" ? "تكبير النص" : "Increase text size"
                }
                title={language === "ar" ? "تكبير النص" : "Increase text size"}
              >
                <AArrowUp size={20} />
              </button>

              <button
                onClick={decreaseText}
                className={buttonBaseClass}
                aria-label={
                  language === "ar" ? "تصغير النص" : "Decrease text size"
                }
                title={language === "ar" ? "تصغير النص" : "Decrease text size"}
              >
                <AArrowDown size={20} />
              </button>

              {/* ========== AUTH BUTTONS BASED ON TOKEN/SESSION ========== */}

              {/* Case 1: User is NOT logged in (No Token) - Show Login & Signup */}
              {!isAuthenticated && (
                <>
                  <Link
                    href="/login"
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                      highContrast
                        ? "bg-yellow-300 text-black border-2 border-yellow-300"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    } ${focusVisible ? "focus:outline-none focus:ring-4 focus:ring-blue-500" : ""}`}
                    aria-label={language === "ar" ? "تسجيل الدخول" : "Login"}
                    onClick={() =>
                      announceForScreenReader(
                        language === "ar" ? "صفحة تسجيل الدخول" : "Login page",
                      )
                    }
                  >
                    <LogIn size={18} aria-hidden="true" />
                    <span>{language === "ar" ? "تسجيل" : "Login"}</span>
                  </Link>
                  <Link
                    href="/signup"
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                      highContrast
                        ? "bg-black text-yellow-300 border-2 border-yellow-300"
                        : "border border-blue-600 text-blue-600 hover:bg-blue-50"
                    } ${focusVisible ? "focus:outline-none focus:ring-4 focus:ring-blue-500" : ""}`}
                    aria-label={language === "ar" ? "إنشاء حساب" : "Sign up"}
                    onClick={() =>
                      announceForScreenReader(
                        language === "ar" ? "صفحة إنشاء حساب" : "Sign up page",
                      )
                    }
                  >
                    <UserPlus size={18} aria-hidden="true" />
                    <span>{language === "ar" ? "اشتراك" : "Sign Up"}</span>
                  </Link>
                </>
              )}

              {/* Case 2: User IS logged in (Has Token) - Show Profile & Logout */}
              {isAuthenticated && (
                <div className="flex items-center gap-3">
                  {/* Profile Link with Avatar */}
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 hover:opacity-80 transition"
                    aria-label={language === "ar" ? "الملف الشخصي" : "Profile"}
                  >
                    {user?.image ? (
                      <img
                        src={user.image}
                        alt={user.name || "User"}
                        className="w-8 h-8 rounded-full border-2 border-blue-500"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                        {user?.name?.charAt(0) ||
                          (() => {
                            const storedUser = localStorage.getItem("user");
                            if (storedUser) {
                              const parsedUser = JSON.parse(storedUser);
                              return parsedUser?.name?.charAt(0) || "U";
                            }
                            return "U";
                          })()}
                      </div>
                    )}
                    <span className="text-sm font-medium hidden lg:inline">
                      {user?.name?.split(" ")[0] ||
                        (() => {
                          const storedUser = localStorage.getItem("user");
                          if (storedUser) {
                            const parsedUser = JSON.parse(storedUser);
                            return parsedUser?.name?.split(" ")[0];
                          }
                          return null;
                        })()}
                    </span>
                  </Link>

                  {/* Logout Button */}
                  <button
                    onClick={handleLogout}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                      highContrast
                        ? "bg-yellow-300 text-black border-2 border-yellow-300"
                        : "bg-red-500 text-white hover:bg-red-600"
                    } ${focusVisible ? "focus:outline-none focus:ring-4 focus:ring-red-500" : ""}`}
                    aria-label={language === "ar" ? "تسجيل الخروج" : "Logout"}
                  >
                    <LogOut size={18} aria-hidden="true" />
                    <span className="hidden lg:inline">
                      {language === "ar" ? "خروج" : "Logout"}
                    </span>
                  </button>
                </div>
              )}

              {/* Voice Control */}
              <button
                onClick={
                  isListening ? stopVoiceNavigation : startVoiceNavigation
                }
                className={`${buttonBaseClass} ${
                  isListening
                    ? highContrast
                      ? "bg-yellow-300 text-black animate-pulse"
                      : "bg-red-600 text-white animate-pulse"
                    : highContrast
                      ? "bg-yellow-300 text-black"
                      : "bg-blue-600 text-white"
                }`}
                aria-label={
                  isListening
                    ? language === "ar"
                      ? "إيقاف الأوامر الصوتية"
                      : "Stop voice commands"
                    : language === "ar"
                      ? "تشغيل الأوامر الصوتية"
                      : "Start voice commands"
                }
                aria-pressed={isListening}
              >
                {isListening ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className={`md:hidden p-2 rounded-lg ${buttonBaseClass}`}
              onClick={() => {
                setIsMobileOpen(!isMobileOpen);
                announceForScreenReader(
                  !isMobileOpen
                    ? language === "ar"
                      ? "فتح القائمة"
                      : "Menu opened"
                    : language === "ar"
                      ? "إغلاق القائمة"
                      : "Menu closed",
                );
              }}
              aria-label={
                isMobileOpen
                  ? language === "ar"
                    ? "إغلاق القائمة"
                    : "Close menu"
                  : language === "ar"
                    ? "فتح القائمة"
                    : "Open menu"
              }
              aria-expanded={isMobileOpen}
              aria-controls="mobile-menu"
            >
              {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileOpen && (
            <div
              id="mobile-menu"
              ref={menuRef}
              className={`md:hidden ${
                highContrast
                  ? "bg-black border-t-2 border-yellow-300"
                  : "bg-white border-t"
              } p-4`}
              role="menu"
              aria-label={
                language === "ar" ? "القائمة الجانبية" : "Mobile menu"
              }
            >
              <div className="space-y-2">
                {/* Navigation Links */}
                {links.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        isActive ? activeLinkClass : inactiveLinkClass
                      } ${focusVisible ? "focus:outline-none focus:ring-4 focus:ring-blue-500" : ""}`}
                      role="menuitem"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => {
                        setIsMobileOpen(false);
                        announceForScreenReader(
                          language === "ar"
                            ? `الانتقال إلى ${link.arName}`
                            : `Navigating to ${link.name}`,
                        );
                      }}
                    >
                      <Icon size={20} aria-hidden="true" />
                      <span className="text-base">{link.name}</span>
                    </Link>
                  );
                })}

                {/* Mobile Accessibility Controls */}
                <div
                  className={`border-t ${highContrast ? "border-yellow-300" : "border-gray-200"} my-4 pt-4`}
                >
                  <p
                    className={`text-sm font-medium mb-2 ${highContrast ? "text-yellow-300" : "text-gray-500"}`}
                  >
                    {language === "ar" ? "إمكانية الوصول" : "Accessibility"}
                  </p>

                  <div className="flex gap-2 mb-3">
                    <button
                      onClick={increaseText}
                      className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg ${buttonBaseClass}`}
                      aria-label={
                        language === "ar" ? "تكبير النص" : "Increase text"
                      }
                    >
                      <AArrowUp size={18} />
                      <span>{language === "ar" ? "تكبير" : "Bigger"}</span>
                    </button>

                    <button
                      onClick={decreaseText}
                      className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg ${buttonBaseClass}`}
                      aria-label={
                        language === "ar" ? "تصغير النص" : "Decrease text"
                      }
                    >
                      <AArrowDown size={18} />
                      <span>{language === "ar" ? "تصغير" : "Smaller"}</span>
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setHighContrast(!highContrast)}
                      className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg ${buttonBaseClass}`}
                      aria-label={
                        language === "ar" ? "التباين العالي" : "High contrast"
                      }
                    >
                      {highContrast ? <Sun size={18} /> : <Moon size={18} />}
                      <span>{language === "ar" ? "تباين" : "Contrast"}</span>
                    </button>

                    <button
                      onClick={
                        isListening ? stopVoiceNavigation : startVoiceNavigation
                      }
                      className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg ${
                        isListening
                          ? highContrast
                            ? "bg-yellow-300 text-black animate-pulse"
                            : "bg-red-600 text-white"
                          : buttonBaseClass
                      }`}
                      aria-label={isListening ? "إيقاف الصوت" : "تشغيل الصوت"}
                    >
                      {isListening ? <Mic size={18} /> : <MicOff size={18} />}
                      <span>
                        {language === "ar"
                          ? isListening
                            ? "إيقاف"
                            : "صوت"
                          : isListening
                            ? "Stop"
                            : "Voice"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* ========== MOBILE AUTH BUTTONS BASED ON TOKEN/SESSION ========== */}

                <div
                  className={`border-t ${highContrast ? "border-yellow-300" : "border-gray-200"} pt-4`}
                >
                  {/* Case 1: User is NOT logged in (No Token) - Show Login & Signup */}
                  {!isAuthenticated && (
                    <div className="space-y-2">
                      <Link
                        href="/login"
                        className={`flex items-center justify-center gap-2 w-full p-3 rounded-lg ${
                          highContrast
                            ? "bg-yellow-300 text-black border-2 border-yellow-300"
                            : "bg-blue-600 text-white"
                        }`}
                        onClick={() => setIsMobileOpen(false)}
                      >
                        <LogIn size={18} />
                        <span>
                          {language === "ar" ? "تسجيل الدخول" : "Login"}
                        </span>
                      </Link>
                      <Link
                        href="/signup"
                        className={`flex items-center justify-center gap-2 w-full p-3 rounded-lg ${
                          highContrast
                            ? "bg-black text-yellow-300 border-2 border-yellow-300"
                            : "border border-blue-600 text-blue-600"
                        }`}
                        onClick={() => setIsMobileOpen(false)}
                      >
                        <UserPlus size={18} />
                        <span>
                          {language === "ar" ? "إنشاء حساب" : "Sign Up"}
                        </span>
                      </Link>
                    </div>
                  )}

                  {/* Case 2: User IS logged in (Has Token) - Show Profile & Logout */}
                  {isAuthenticated && (
                    <div className="space-y-2">
                      {/* User Info Card - Clickable to Profile */}
                      <Link
                        href="/profile"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition"
                        onClick={() => setIsMobileOpen(false)}
                      >
                        {user?.image ? (
                          <img
                            src={user.image}
                            alt={user.name}
                            className="w-10 h-10 rounded-full"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                            {user?.name?.charAt(0) ||
                              (() => {
                                const storedUser = localStorage.getItem("user");
                                if (storedUser) {
                                  const parsedUser = JSON.parse(storedUser);
                                  return parsedUser?.name?.charAt(0) || "U";
                                }
                                return "U";
                              })()}
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="font-semibold">
                            {user?.name ||
                              (() => {
                                const storedUser = localStorage.getItem("user");
                                if (storedUser) {
                                  const parsedUser = JSON.parse(storedUser);
                                  return parsedUser?.name;
                                }
                                return null;
                              })()}
                          </p>
                          <p className="text-xs text-gray-500">
                            {user?.email ||
                              (() => {
                                const storedUser = localStorage.getItem("user");
                                if (storedUser) {
                                  const parsedUser = JSON.parse(storedUser);
                                  return parsedUser?.email;
                                }
                                return null;
                              })()}
                          </p>
                        </div>
                      </Link>

                      {/* Logout Button */}
                      <button
                        onClick={handleLogout}
                        className={`flex items-center justify-center gap-2 w-full p-3 rounded-lg ${
                          highContrast
                            ? "bg-yellow-300 text-black"
                            : "bg-red-500 text-white"
                        }`}
                      >
                        <LogOut size={18} />
                        <span>
                          {language === "ar" ? "تسجيل الخروج" : "Logout"}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </nav>

        {/* Voice Command Hint */}
        {voiceCommandHint && isListening && (
          <div
            className={`text-center py-2 text-sm ${
              highContrast
                ? "bg-yellow-300 text-black"
                : "bg-blue-100 text-blue-800"
            }`}
            role="status"
            aria-live="polite"
          >
            {voiceCommandHint}
          </div>
        )}
      </header>

      {/* Main Content Anchor */}
      <main id="main-content" tabIndex={-1} className="outline-none" />

      {/* Custom CSS */}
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

        .high-contrast button:focus {
          outline: 4px solid #ffd700 !important;
          outline-offset: 2px !important;
        }

        .high-contrast a:focus {
          outline: 4px solid #ffd700 !important;
          outline-offset: 2px !important;
        }

        .high-contrast input:focus {
          outline: 4px solid #ffd700 !important;
          outline-offset: 2px !important;
        }

        .screen-reader-mode *:focus {
          outline: 4px solid #000 !important;
          outline-offset: 2px !important;
        }
      `}</style>
    </>
  );
}
