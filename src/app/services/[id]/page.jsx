"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Calendar,
  Heart,
  Volume2,
  VolumeX,
  Mic,
  ArrowLeft,
  Star,
  Phone,
  User,
  Info,
  CheckCircle,
  XCircle,
  Accessibility,
  Moon,
  Sun,
} from "lucide-react";
import api from "@/lib/api";

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const recognitionRef = useRef(null);
  const modalRef = useRef(null);
  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const dateInputRef = useRef(null);

  const [service, setService] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", date: "" });
  const [language, setLanguage] = useState("en");
  const [isFavorite, setIsFavorite] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [voiceInputActive, setVoiceInputActive] = useState(false);
  const [currentVoiceField, setCurrentVoiceField] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  // API URL
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://smart-assistant-production.up.railway.app";

  // Helper function to get image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return "/images/service-placeholder.jpg";

    // If it's already a full URL, return it
    if (imagePath.startsWith("http")) return imagePath;

    // If it starts with /storage, add base URL
    if (imagePath.startsWith("/storage")) {
      return `https://smart-assistant-production.up.railway.app${imagePath}`;
    }

    // If it starts with storage/ (without slash)
    if (imagePath.startsWith("storage/")) {
      return `${API_BASE_URL}/${imagePath}`;
    }

    // Default: assume it's stored in storage/services/
    return `${API_BASE_URL}/storage/${imagePath}`;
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

  // Load user from localStorage
  useEffect(() => {
    const currentUser = localStorage.getItem("user");
    if (currentUser) {
      setUser(JSON.parse(currentUser));
    }
  }, []);

  /* ================= LOAD SERVICE FROM API ================= */
  useEffect(() => {
    const loadService = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch service details
        const response = await api.get(`/services/${id}`);

        if (response.data) {
          const serviceData = response.data;

          // Format service data for display
          const formattedService = {
            id: serviceData.id,
            name: language === "ar" ? serviceData.name_ar : serviceData.name_en,
            shortDescription:
              language === "ar"
                ? serviceData.short_description_ar || serviceData.description_ar
                : serviceData.short_description_en ||
                  serviceData.description_en,
            description:
              language === "ar"
                ? serviceData.description_ar
                : serviceData.description_en,
            longDescription:
              language === "ar"
                ? serviceData.long_description_ar || serviceData.description_ar
                : serviceData.long_description_en || serviceData.description_en,
            location: serviceData.location,
            address: serviceData.address || serviceData.location,
            phone: serviceData.phone || "+966 11 234 5678",
            email: serviceData.email || "info@example.com",
            image: getImageUrl(serviceData.image),
            rating: serviceData.rating || 0,
            reviews: serviceData.reviews_count || 0,
            duration:
              serviceData.duration ||
              (language === "ar" ? "٤-٨ أسابيع" : "4-8 weeks"),
            price: serviceData.price || 0,
            accessibility: {
              wheelchair: true,
              braille: true,
              audio: true,
              signLanguage: false,
            },
          };

          setService(formattedService);

          // Check if service is in favorites
          const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
          setIsFavorite(favorites.includes(parseInt(id)));

          // Welcome message
          setTimeout(() => {
            const welcomeMsg =
              language === "ar"
                ? `مرحباً بك في صفحة ${formattedService.name}. يمكنك استخدام الأوامر الصوتية أو التنقل باللوحة.`
                : `Welcome to ${formattedService.name}. You can use voice commands or keyboard navigation.`;
            speak(welcomeMsg, false);
          }, 1000);
        }
      } catch (error) {
        console.error("Error loading service:", error);
        setError(
          error.response?.data?.message || "Failed to load service details",
        );
        speak(
          language === "ar"
            ? "حدث خطأ في تحميل تفاصيل الخدمة"
            : "Error loading service details",
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadService();
    }
  }, [id, language]);

  /* ================= FAVORITES ================= */
  const toggleFavorite = async () => {
    if (!user) {
      speak(
        language === "ar"
          ? "يرجى تسجيل الدخول لإضافة الخدمات إلى المفضلة"
          : "Please login to add services to favorites",
      );
      router.push("/login");
      return;
    }

    try {
      // Call API to toggle favorite
      const response = await api.post(`/favorites/${service.id}`);

      if (response.data.message) {
        const favorites = JSON.parse(localStorage.getItem("favorites")) || [];

        if (isFavorite) {
          const newFavorites = favorites.filter((f) => f !== service.id);
          localStorage.setItem("favorites", JSON.stringify(newFavorites));
          setIsFavorite(false);
          speak(
            language === "ar"
              ? "تمت الإزالة من المفضلة"
              : "Removed from favorites",
          );
        } else {
          const newFavorites = [...favorites, service.id];
          localStorage.setItem("favorites", JSON.stringify(newFavorites));
          setIsFavorite(true);
          speak(
            language === "ar"
              ? "تمت الإضافة إلى المفضلة"
              : "Added to favorites",
          );
        }
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
      speak(
        language === "ar"
          ? "حدث خطأ في تحديث المفضلة"
          : "Error updating favorites",
      );
    }
  };

  /* ================= SPEECH ================= */
  const speak = (text, autoStop = true) => {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === "ar" ? "ar-SA" : "en-US";
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error("Speech error:", error);
      setIsSpeaking(false);
    }
  };

  const stopVoice = () => {
    try {
      window.speechSynthesis.cancel();
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      setIsSpeaking(false);
      setVoiceInputActive(false);
      setCurrentVoiceField(null);
    } catch (error) {
      console.error("Stop voice error:", error);
    }
  };

  const startVoiceInput = (fieldName = null) => {
    stopVoice();

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      speak(
        language === "ar"
          ? "المتصفح لا يدعم الإدخال الصوتي"
          : "Browser doesn't support voice input",
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === "ar" ? "ar-SA" : "en-US";
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.start();
      recognitionRef.current = recognition;
      setVoiceInputActive(true);

      if (fieldName) {
        setCurrentVoiceField(fieldName);
        const promptMsg =
          language === "ar"
            ? `تحدث الآن لإدخال ${fieldName === "name" ? "الاسم" : fieldName === "phone" ? "رقم الهاتف" : "التاريخ"}`
            : `Speak now to enter ${fieldName}`;
        speak(promptMsg, false);
      } else {
        speak(
          language === "ar"
            ? "تحدث الآن... أنا أستمع"
            : "Speak now... I'm listening",
          false,
        );
      }

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;

        if (fieldName) {
          handleVoiceFieldInput(fieldName, transcript);
        } else {
          processVoiceCommand(transcript);
        }

        setVoiceInputActive(false);
        setCurrentVoiceField(null);
      };

      recognition.onerror = (event) => {
        console.error("Recognition error:", event.error);
        setVoiceInputActive(false);
        setCurrentVoiceField(null);
        speak(
          language === "ar"
            ? "عذراً، لم أتمكن من سماعك. حاول مرة أخرى"
            : "Sorry, I couldn't hear you. Try again",
        );
      };

      recognition.onend = () => {
        setVoiceInputActive(false);
        setCurrentVoiceField(null);
      };
    } catch (error) {
      console.error("Voice input error:", error);
      setVoiceInputActive(false);
      setCurrentVoiceField(null);
    }
  };

  const handleVoiceFieldInput = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    if (field === "name") {
      setTimeout(() => phoneInputRef.current?.focus(), 500);
      speak(
        language === "ar"
          ? "تم إدخال الاسم. الآن أدخل رقم الهاتف"
          : "Name entered. Now enter phone number",
      );
    } else if (field === "phone") {
      setTimeout(() => dateInputRef.current?.focus(), 500);
      speak(
        language === "ar"
          ? "تم إدخال رقم الهاتف. الآن اختر التاريخ"
          : "Phone entered. Now select date",
      );
    } else if (field === "date") {
      speak(
        language === "ar"
          ? "تم إدخال التاريخ. اضغط تأكيد لإتمام الحجز"
          : "Date entered. Press confirm to complete booking",
      );
    }
  };

  const processVoiceCommand = (command) => {
    const cmd = command.toLowerCase();

    if (cmd.includes("book") || cmd.includes("حجز")) {
      setShowBooking(true);
      speak(
        language === "ar"
          ? "فتحت نافذة الحجز. ما اسمك؟"
          : "Booking opened. What's your name?",
      );
      setTimeout(() => nameInputRef.current?.focus(), 500);
    } else if (cmd.includes("favorite") || cmd.includes("مفضلة")) {
      toggleFavorite();
    } else if (cmd.includes("back") || cmd.includes("رجوع")) {
      router.back();
    } else if (cmd.includes("read") || cmd.includes("اقرأ")) {
      readServiceDetails();
    } else if (cmd.includes("contact") || cmd.includes("اتصال")) {
      readContactInfo();
    }
  };

  const readServiceDetails = () => {
    if (!service) return;
    const text =
      language === "ar"
        ? `${service.name}. ${service.longDescription || service.description}. الموقع: ${service.location}. العنوان: ${service.address}. التقييم: ${service.rating} من 5. يمكنك إضافة الخدمة إلى المفضلة أو المتابعة للحجز.`
        : `${service.name}. ${service.longDescription || service.description}. Location: ${service.location}. Address: ${service.address}. Rating: ${service.rating} out of 5. You can add this service to favorites or proceed to booking.`;
    speak(text);
  };

  const readContactInfo = () => {
    if (!service) return;
    const text =
      language === "ar"
        ? `معلومات الاتصال: هاتف: ${service.phone}. بريد إلكتروني: ${service.email}. العنوان: ${service.address}`
        : `Contact information: Phone: ${service.phone}. Email: ${service.email}. Address: ${service.address}`;
    speak(text);
  };

  /* ================= BOOKING ================= */
  const validateForm = () => {
    const errors = {};

    if (!form.name.trim()) {
      errors.name = language === "ar" ? "الاسم مطلوب" : "Name is required";
    }

    if (!form.phone.trim()) {
      errors.phone =
        language === "ar" ? "رقم الهاتف مطلوب" : "Phone is required";
    } else if (!/^[\d\+\-\s]+$/.test(form.phone)) {
      errors.phone =
        language === "ar" ? "رقم هاتف غير صحيح" : "Invalid phone number";
    }

    if (!form.date) {
      errors.date = language === "ar" ? "التاريخ مطلوب" : "Date is required";
    } else if (new Date(form.date) < new Date()) {
      errors.date =
        language === "ar"
          ? "التاريخ يجب أن يكون في المستقبل"
          : "Date must be in the future";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleBookingConfirm = async () => {
    if (!user) {
      speak(
        language === "ar" ? "يرجى تسجيل الدخول للحجز" : "Please login to book",
      );
      router.push("/login");
      return;
    }

    if (validateForm()) {
      setBookingSuccess(true);

      try {
        // Send booking to API
        const bookingData = {
          service_id: service.id,
          booking_date: form.date,
          booking_time: "10:00:00",
          notes: `Booked by ${form.name}, Phone: ${form.phone}`,
        };

        await api.post("/bookings", bookingData);

        const successMsg =
          language === "ar"
            ? `تم حجز الخدمة بنجاح باسم ${form.name}. سيتم الاتصال بك على الرقم ${form.phone} لتأكيد الموعد.`
            : `Service booked successfully for ${form.name}. You will be contacted at ${form.phone} to confirm the appointment.`;

        speak(successMsg);

        setTimeout(() => {
          setShowBooking(false);
          setBookingSuccess(false);
          setForm({ name: "", phone: "", date: "" });
          setFormErrors({});
        }, 5000);
      } catch (error) {
        console.error("Booking error:", error);
        setBookingSuccess(false);
        speak(
          language === "ar"
            ? "حدث خطأ في تأكيد الحجز"
            : "Error confirming booking",
        );
      }
    } else {
      const errorFields = Object.keys(formErrors).join(", ");
      speak(
        language === "ar"
          ? `يرجى تصحيح الأخطاء في: ${errorFields}`
          : `Please correct errors in: ${errorFields}`,
      );
    }
  };

  /* ================= KEYBOARD NAVIGATION ================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.altKey && e.key === "v") {
        e.preventDefault();
        startVoiceInput();
      }
      if (e.altKey && e.key === "f") {
        e.preventDefault();
        toggleFavorite();
      }
      if (e.altKey && e.key === "b") {
        e.preventDefault();
        setShowBooking(true);
      }
      if (e.key === "Escape" && showBooking) {
        setShowBooking(false);
        setBookingSuccess(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showBooking, language]);

  /* ================= UI ================= */
  const textClass = largeText ? "text-lg" : "text-base";
  const headingClass = largeText ? "text-5xl" : "text-4xl";
  const buttonClass = `px-6 py-3 rounded-xl font-medium focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-offset-2 transition-all ${highContrast ? "bg-black text-yellow-300 border-2 border-yellow-300" : "bg-blue-600 text-white hover:bg-blue-700"}`;

  // Loading state
  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${highContrast ? "bg-black text-yellow-300" : "bg-gray-50"}`}
      >
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className={textClass}>
            {language === "ar" ? "جاري تحميل الخدمة..." : "Loading service..."}
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !service) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${highContrast ? "bg-black text-yellow-300" : "bg-gray-50"}`}
      >
        <div className="text-center space-y-4">
          <p className={`${textClass} mb-4 text-red-500`}>
            {error ||
              (language === "ar" ? "الخدمة غير موجودة" : "Service not found")}
          </p>
          <button onClick={() => router.back()} className={buttonClass}>
            {language === "ar" ? "العودة" : "Go Back"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${highContrast ? "bg-black text-yellow-300" : "bg-gray-50"} p-4 md:p-8 transition-colors duration-300`}
    >
      {/* Accessibility Toolbar */}
      <div className="fixed top-4 right-4 z-50 flex gap-2 bg-white dark:bg-gray-800 p-2 rounded-xl shadow-lg">
        <button
          onClick={() => setHighContrast(!highContrast)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label={
            highContrast ? "تعطيل التباين العالي" : "تفعيل التباين العالي"
          }
        >
          <Accessibility size={20} />
        </button>
        <button
          onClick={() => setLargeText(!largeText)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label={largeText ? "تصغير النص" : "تكبير النص"}
        >
          {largeText ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <button
          onClick={isSpeaking ? stopVoice : () => readServiceDetails()}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label={isSpeaking ? "إيقاف القراءة" : "قراءة التفاصيل"}
        >
          {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <button
          onClick={() => startVoiceInput()}
          className={`p-2 rounded-lg ${voiceInputActive ? "bg-red-500 text-white animate-pulse" : "hover:bg-gray-100 dark:hover:bg-gray-700"}`}
        >
          <Mic size={20} />
        </button>
      </div>

      {/* Keyboard shortcuts hint */}
      <div
        className={`fixed bottom-4 right-4 ${highContrast ? "bg-yellow-300 text-black" : "bg-gray-800 text-white"} p-3 rounded-xl text-sm opacity-75 hover:opacity-100 transition-opacity z-40`}
      >
        <p className="font-bold mb-1">
          🔊{" "}
          {language === "ar" ? "اختصارات لوحة المفاتيح" : "Keyboard shortcuts"}
        </p>
        <p>Alt+V: {language === "ar" ? "أمر صوتي" : "Voice command"}</p>
        <p>Alt+F: {language === "ar" ? "مفضلة" : "Favorite"}</p>
        <p>Alt+B: {language === "ar" ? "حجز" : "Book"}</p>
        <p>Esc: {language === "ar" ? "إغلاق" : "Close"}</p>
      </div>

      <div className="max-w-6xl mx-auto space-y-8">
        {/* Back button */}
        <button
          onClick={() => router.back()}
          className={`flex items-center gap-2 font-medium ${highContrast ? "text-yellow-300" : "text-blue-600"} focus:outline-none focus:ring-4 focus:ring-blue-500 rounded-lg px-4 py-2`}
        >
          <ArrowLeft size={20} />
          <span>{language === "ar" ? "رجوع" : "Back"}</span>
        </button>

        {/* Header with title and favorite */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h1 className={`${headingClass} font-bold`}>{service.name}</h1>
          <div className="flex items-center gap-4">
            <div
              className={`flex items-center gap-1 ${highContrast ? "text-yellow-300" : "text-yellow-500"}`}
            >
              <Star size={20} fill="currentColor" />
              <span className="font-bold">{service.rating}</span>
              <span className={textClass}>({service.reviews})</span>
            </div>
            <button
              onClick={toggleFavorite}
              className={`p-3 rounded-full focus:outline-none focus:ring-4 focus:ring-blue-500 ${isFavorite ? (highContrast ? "bg-yellow-300 text-black" : "bg-red-100") : ""}`}
            >
              <Heart
                size={30}
                className={
                  isFavorite
                    ? highContrast
                      ? "text-black"
                      : "text-red-500 fill-red-500"
                    : "text-gray-400"
                }
              />
            </button>
          </div>
        </div>

        {/* Image */}
        <div className="relative rounded-2xl overflow-hidden shadow-2xl">
          <img
            src={service.image}
            alt={service.name}
            className="w-full h-96 object-cover"
            onError={(e) => {
              e.target.src = "/images/service-placeholder.jpg";
            }}
          />
          <div className="absolute bottom-4 left-4 flex gap-2 flex-wrap">
            {service.accessibility?.wheelchair && (
              <span
                className={`${highContrast ? "bg-yellow-300 text-black" : "bg-blue-600 text-white"} px-3 py-1 rounded-full text-sm font-medium`}
              >
                ♿ {language === "ar" ? "مدخل كراسي" : "Wheelchair"}
              </span>
            )}
            {service.accessibility?.braille && (
              <span
                className={`${highContrast ? "bg-yellow-300 text-black" : "bg-green-600 text-white"} px-3 py-1 rounded-full text-sm font-medium`}
              >
                ⠃⠗⠇ {language === "ar" ? "برايل" : "Braille"}
              </span>
            )}
            {service.accessibility?.audio && (
              <span
                className={`${highContrast ? "bg-yellow-300 text-black" : "bg-purple-600 text-white"} px-3 py-1 rounded-full text-sm font-medium`}
              >
                🔊 {language === "ar" ? "دليل صوتي" : "Audio guide"}
              </span>
            )}
          </div>
        </div>

        {/* Service details cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className={`${highContrast ? "bg-gray-900 border-2 border-yellow-300" : "bg-white"} p-6 rounded-2xl shadow-lg space-y-4`}
          >
            <div className="flex items-center gap-2">
              <Info size={20} />
              <h2 className={`text-2xl font-bold`}>
                {language === "ar" ? "عن الخدمة" : "About"}
              </h2>
            </div>
            <p className={`${textClass} leading-relaxed`}>
              {service.longDescription || service.description}
            </p>
            {service.duration && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm opacity-75">
                  {language === "ar" ? "المدة:" : "Duration:"}
                </p>
                <p className="font-semibold">{service.duration}</p>
              </div>
            )}
            {service.price > 0 && (
              <div>
                <p className="text-sm opacity-75">
                  {language === "ar" ? "السعر:" : "Price:"}
                </p>
                <p className="font-semibold text-lg">${service.price}</p>
              </div>
            )}
          </div>

          <div
            className={`${highContrast ? "bg-gray-900 border-2 border-yellow-300" : "bg-white"} p-6 rounded-2xl shadow-lg space-y-4`}
          >
            <h2 className={`text-2xl font-bold`}>
              {language === "ar" ? "الموقع والتواصل" : "Location & Contact"}
            </h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin size={20} className="mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold">{service.location}</p>
                  <p className={textClass}>{service.address}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={20} />
                <a
                  href={`tel:${service.phone}`}
                  className={`${highContrast ? "text-yellow-300 underline" : "text-blue-600"} hover:opacity-80 ${textClass}`}
                >
                  {service.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-10 7L2 7" />
                </svg>
                <a
                  href={`mailto:${service.email}`}
                  className={`${highContrast ? "text-yellow-300 underline" : "text-blue-600"} hover:opacity-80 ${textClass}`}
                >
                  {service.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => setShowBooking(true)}
            className={`${buttonClass} flex items-center justify-center gap-2 flex-1`}
          >
            <Calendar size={20} />
            {language === "ar" ? "احجز الآن" : "Book Now"}
          </button>
          <button
            onClick={readContactInfo}
            className={`${highContrast ? "bg-yellow-300 text-black" : "bg-gray-600 text-white"} ${buttonClass} flex items-center justify-center gap-2 flex-1`}
          >
            <Phone size={20} />
            {language === "ar" ? "معلومات الاتصال" : "Contact Info"}
          </button>
        </div>
      </div>

      {/* Booking Modal */}
      {showBooking && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50"
          onClick={(e) => e.target === e.currentTarget && setShowBooking(false)}
        >
          <div
            className={`${highContrast ? "bg-gray-900 border-4 border-yellow-300" : "bg-white"} rounded-2xl w-full max-w-md p-8 shadow-2xl`}
          >
            {bookingSuccess ? (
              <div className="text-center space-y-4">
                <div className="flex justify-center">
                  <CheckCircle size={60} className="text-green-500" />
                </div>
                <h3 className={`text-2xl font-bold`}>
                  {language === "ar"
                    ? "تم الحجز بنجاح!"
                    : "Booking Successful!"}
                </h3>
                <p className={textClass}>
                  {language === "ar"
                    ? `شكراً ${form.name}، سيتم التواصل معك قريباً على ${form.phone}`
                    : `Thank you ${form.name}, you will be contacted soon at ${form.phone}`}
                </p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-6">
                  <h2 className={`text-2xl font-bold`}>
                    {language === "ar" ? "تأكيد الحجز" : "Confirm Booking"}
                  </h2>
                  <button
                    onClick={() => setShowBooking(false)}
                    className="p-2 hover:bg-gray-100 rounded-full"
                  >
                    <XCircle size={24} />
                  </button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className={`block mb-2 font-medium ${textClass}`}>
                      {language === "ar" ? "الاسم" : "Name"} *
                    </label>
                    <div className="flex gap-2">
                      <input
                        ref={nameInputRef}
                        type="text"
                        placeholder={
                          language === "ar" ? "أدخل اسمك" : "Enter your name"
                        }
                        className={`w-full border-2 p-3 rounded-lg ${formErrors.name ? "border-red-500" : "border-gray-300"} ${highContrast ? "bg-black text-yellow-300 border-yellow-300" : ""} focus:outline-none focus:ring-4 focus:ring-blue-500`}
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                      />
                      <button
                        onClick={() => startVoiceInput("name")}
                        className={`p-3 rounded-lg ${voiceInputActive && currentVoiceField === "name" ? "bg-red-500 text-white animate-pulse" : highContrast ? "bg-yellow-300 text-black" : "bg-gray-200"}`}
                      >
                        <Mic size={20} />
                      </button>
                    </div>
                    {formErrors.name && (
                      <p className="text-red-500 text-sm mt-1">
                        {formErrors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={`block mb-2 font-medium ${textClass}`}>
                      {language === "ar" ? "رقم الهاتف" : "Phone Number"} *
                    </label>
                    <div className="flex gap-2">
                      <input
                        ref={phoneInputRef}
                        type="tel"
                        placeholder="05xxxxxxxx"
                        className={`w-full border-2 p-3 rounded-lg ${formErrors.phone ? "border-red-500" : "border-gray-300"} ${highContrast ? "bg-black text-yellow-300 border-yellow-300" : ""} focus:outline-none focus:ring-4 focus:ring-blue-500`}
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                      />
                      <button
                        onClick={() => startVoiceInput("phone")}
                        className={`p-3 rounded-lg ${voiceInputActive && currentVoiceField === "phone" ? "bg-red-500 text-white animate-pulse" : highContrast ? "bg-yellow-300 text-black" : "bg-gray-200"}`}
                      >
                        <Mic size={20} />
                      </button>
                    </div>
                    {formErrors.phone && (
                      <p className="text-red-500 text-sm mt-1">
                        {formErrors.phone}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={`block mb-2 font-medium ${textClass}`}>
                      {language === "ar" ? "تاريخ الحجز" : "Booking Date"} *
                    </label>
                    <div className="flex gap-2">
                      <input
                        ref={dateInputRef}
                        type="date"
                        className={`w-full border-2 p-3 rounded-lg ${formErrors.date ? "border-red-500" : "border-gray-300"} ${highContrast ? "bg-black text-yellow-300 border-yellow-300" : ""} focus:outline-none focus:ring-4 focus:ring-blue-500`}
                        value={form.date}
                        onChange={(e) =>
                          setForm({ ...form, date: e.target.value })
                        }
                        min={new Date().toISOString().split("T")[0]}
                      />
                      <button
                        onClick={() => startVoiceInput("date")}
                        className={`p-3 rounded-lg ${voiceInputActive && currentVoiceField === "date" ? "bg-red-500 text-white animate-pulse" : highContrast ? "bg-yellow-300 text-black" : "bg-gray-200"}`}
                      >
                        <Mic size={20} />
                      </button>
                    </div>
                    {formErrors.date && (
                      <p className="text-red-500 text-sm mt-1">
                        {formErrors.date}
                      </p>
                    )}
                  </div>
                  <div
                    className={`${highContrast ? "bg-gray-800" : "bg-blue-50"} p-4 rounded-lg mt-4`}
                  >
                    <p className="font-semibold mb-2">
                      {service.shortDescription}
                    </p>
                    <p className={`text-sm ${textClass}`}>
                      {service.location} - {service.address}
                    </p>
                  </div>
                  <button
                    onClick={handleBookingConfirm}
                    className={`w-full ${buttonClass} mt-4`}
                  >
                    {language === "ar" ? "تأكيد الحجز" : "Confirm Booking"}
                  </button>
                  <p
                    className={`text-sm text-center ${highContrast ? "text-yellow-300" : "text-gray-500"}`}
                  >
                    🎤{" "}
                    {language === "ar"
                      ? "يمكنك استخدام الأوامر الصوتية في أي حقل"
                      : "You can use voice input in any field"}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .high-contrast {
          background-color: black;
          color: #ffd700;
        }
        .high-contrast button:focus {
          outline: 4px solid #ffd700;
          outline-offset: 2px;
        }
        .high-contrast input {
          background-color: black;
          color: #ffd700;
          border-color: #ffd700;
        }
        .high-contrast input::placeholder {
          color: #ffd700;
          opacity: 0.7;
        }
        .large-text {
          font-size: 120%;
        }
        .large-text h1 {
          font-size: 3.5rem;
        }
        .large-text h2 {
          font-size: 2.5rem;
        }
        .large-text p,
        .large-text span,
        .large-text button,
        .large-text input {
          font-size: 1.2rem;
        }
        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}
