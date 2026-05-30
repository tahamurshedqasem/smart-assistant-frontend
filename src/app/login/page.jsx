"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import axios from "axios";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Chrome,
  Facebook,
  Github,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  User,
  Shield,
  Key,
  Smartphone,
  Mail as MailIcon,
  MessageCircle,
  HelpCircle,
  X,
  Users,
  Settings,
  LayoutDashboard,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [language, setLanguage] = useState("ar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);

  // API URL
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://smart-assistant-production.up.railway.app/api";

  // Load saved preferences
  useEffect(() => {
    const savedLang = localStorage.getItem("assistantLang");
    const savedContrast = localStorage.getItem("highContrast");
    const savedTextSize = localStorage.getItem("largeText");
    const savedEmail = localStorage.getItem("rememberedEmail");

    if (savedLang) setLanguage(savedLang);
    if (savedContrast) setHighContrast(savedContrast === "true");
    if (savedTextSize) setLargeText(savedTextSize === "true");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  // Save preferences when changed
  useEffect(() => {
    localStorage.setItem("highContrast", highContrast);
    document.body.classList.toggle("high-contrast", highContrast);
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem("largeText", largeText);
    document.body.classList.toggle("large-text", largeText);
  }, [largeText]);

  // Toggle language
  const toggleLanguage = () => {
    const newLang = language === "ar" ? "en" : "ar";
    setLanguage(newLang);
    localStorage.setItem("assistantLang", newLang);
  };

  // Validate form
  const validateForm = () => {
    if (!email.trim()) {
      setError(
        language === "ar" ? "البريد الإلكتروني مطلوب" : "Email is required",
      );
      return false;
    }
    if (!password) {
      setError(
        language === "ar" ? "كلمة المرور مطلوبة" : "Password is required",
      );
      return false;
    }
    return true;
  };

  // Handle email/password login with Laravel API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // Call Laravel login API
      const response = await axios.post(`${API_URL}/login`, {
        email: email,
        password: password,
      });

      if (response.data.token && response.data.user) {
        // Store token and user data
        localStorage.setItem("auth_token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        // Save email if remember me is checked
        if (rememberMe) {
          localStorage.setItem("rememberedEmail", email);
        } else {
          localStorage.removeItem("rememberedEmail");
        }

        setSuccess(
          language === "ar"
            ? `مرحباً ${response.data.user.role === "admin" ? "المدير" : "المستخدم"}! جاري التحويل...`
            : `Welcome ${response.data.user.role === "admin" ? "Admin" : "User"}! Redirecting...`,
        );

        // Redirect based on role
        setTimeout(() => {
          if (response.data.user.role === "admin") {
            router.push("/admin/dashboard");
          } else {
            router.push("/home");
          }
        }, 1500);
      }
    } catch (error) {
      console.error("Login error:", error);

      if (error.response?.status === 401) {
        setError(
          language === "ar"
            ? "البريد الإلكتروني أو كلمة المرور غير صحيحة"
            : "Invalid email or password",
        );
      } else if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else {
        setError(
          language === "ar"
            ? "حدث خطأ في الاتصال بالخادم"
            : "Server connection error",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google login with NextAuth
  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError("");

    try {
      const result = await signIn("google", {
        callbackUrl: "/home",
        redirect: false,
      });

      if (result?.error) {
        setError(
          language === "ar"
            ? "فشل تسجيل الدخول باستخدام Google"
            : "Google login failed",
        );
      } else if (result?.url) {
        window.location.href = result.url;
      }
    } catch (error) {
      console.error("Google login error:", error);
      setError(
        language === "ar"
          ? "حدث خطأ في الاتصال بخدمة Google"
          : "Error connecting to Google",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Facebook login
  const handleFacebookLogin = async () => {
    setIsLoading(true);
    setError("");

    try {
      const result = await signIn("facebook", {
        callbackUrl: "/home",
        redirect: false,
      });

      if (result?.error) {
        setError(
          language === "ar"
            ? "فشل تسجيل الدخول باستخدام Facebook"
            : "Facebook login failed",
        );
      } else if (result?.url) {
        window.location.href = result.url;
      }
    } catch (error) {
      console.error("Facebook login error:", error);
      setError(
        language === "ar"
          ? "حدث خطأ في الاتصال بخدمة Facebook"
          : "Error connecting to Facebook",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle GitHub login
  const handleGithubLogin = async () => {
    setIsLoading(true);
    setError("");

    try {
      const result = await signIn("github", {
        callbackUrl: "/home",
        redirect: false,
      });

      if (result?.error) {
        setError(
          language === "ar"
            ? "فشل تسجيل الدخول باستخدام GitHub"
            : "GitHub login failed",
        );
      } else if (result?.url) {
        window.location.href = result.url;
      }
    } catch (error) {
      console.error("GitHub login error:", error);
      setError(
        language === "ar"
          ? "حدث خطأ في الاتصال بخدمة GitHub"
          : "Error connecting to GitHub",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // UI Classes
  const buttonClass = `px-4 py-2 rounded-lg font-medium transition-all ${
    highContrast
      ? "bg-black text-yellow-300 border-2 border-yellow-300 hover:bg-yellow-300 hover:text-black"
      : "hover:bg-gray-100"
  }`;

  const inputClass = `w-full p-3 rounded-lg border-2 ${
    highContrast
      ? "bg-black text-yellow-300 border-yellow-300"
      : "border-gray-300 focus:border-blue-500"
  } focus:outline-none focus:ring-4 focus:ring-blue-500 transition-all duration-200`;

  const cardClass = highContrast
    ? "bg-gray-900 border-2 border-yellow-300"
    : "bg-white";

  return (
    <div
      className={`min-h-screen ${highContrast ? "bg-black" : "bg-gray-50"}`}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      {/* Accessibility Controls */}
      <div className="absolute top-4 left-4 flex gap-2 z-10">
        <button onClick={toggleLanguage} className={buttonClass}>
          {language === "ar" ? "English" : "العربية"}
        </button>

        <button
          onClick={() => setHighContrast(!highContrast)}
          className={buttonClass}
          title={
            highContrast ? "Disable high contrast" : "Enable high contrast"
          }
        >
          {highContrast ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>

        <button
          onClick={() => setLargeText(!largeText)}
          className={buttonClass}
          title={largeText ? "Normal text" : "Large text"}
        >
          {largeText ? "A" : "A+"}
        </button>
      </div>

      <div className="flex min-h-screen">
        {/* Left Side - Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
          <div className="max-w-md w-full">
            {/* Header */}
            <div className="text-center mb-8">
              <Link href="/" className="inline-block mb-6">
                <h1 className="text-3xl font-bold text-blue-600">
                  Smart Assist
                </h1>
              </Link>
              <h2
                className={`${largeText ? "text-3xl" : "text-2xl"} font-bold mb-2`}
              >
                {language === "ar" ? "تسجيل الدخول" : "Welcome Back"}
              </h2>
              <p
                className={`${largeText ? "text-lg" : "text-base"} opacity-75`}
              >
                {language === "ar"
                  ? "سجل دخولك للوصول إلى خدماتنا"
                  : "Login to access our services"}
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div
                className={`mb-6 p-4 ${highContrast ? "bg-yellow-300 text-black" : "bg-red-100 text-red-700"} rounded-lg flex items-center gap-3`}
                role="alert"
              >
                <AlertCircle size={20} />
                <span>{error}</span>
                <button onClick={() => setError("")} className="mr-auto">
                  <X size={18} />
                </button>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div
                className={`mb-6 p-4 ${highContrast ? "bg-yellow-300 text-black" : "bg-green-100 text-green-700"} rounded-lg flex items-center gap-3`}
                role="status"
              >
                <CheckCircle size={20} />
                <span>{success}</span>
              </div>
            )}

            {/* Social Login Buttons */}
            <div className="space-y-3 mb-6">
              <button
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
              >
                <Chrome size={20} />
                <span>
                  {language === "ar"
                    ? "تسجيل الدخول باستخدام Google"
                    : "Sign in with Google"}
                </span>
              </button>

              <button
                onClick={handleFacebookLogin}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                <Facebook size={20} />
                <span>
                  {language === "ar"
                    ? "تسجيل الدخول باستخدام Facebook"
                    : "Sign in with Facebook"}
                </span>
              </button>

              <button
                onClick={handleGithubLogin}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition disabled:opacity-50"
              >
                <Github size={20} />
                <span>
                  {language === "ar"
                    ? "تسجيل الدخول باستخدام GitHub"
                    : "Sign in with GitHub"}
                </span>
              </button>
            </div>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  {language === "ar" ? "أو" : "or"}
                </span>
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Field */}
              <div>
                <label
                  className={`block ${largeText ? "text-lg" : "text-sm"} font-medium mb-2`}
                >
                  {language === "ar" ? "البريد الإلكتروني" : "Email Address"}
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      language === "ar"
                        ? "example@domain.com"
                        : "example@domain.com"
                    }
                    className={inputClass}
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label
                  className={`block ${largeText ? "text-lg" : "text-sm"} font-medium mb-2`}
                >
                  {language === "ar" ? "كلمة المرور" : "Password"}
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={language === "ar" ? "********" : "********"}
                    className={`${inputClass} pr-10`}
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="remember"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label
                    htmlFor="remember"
                    className={`${largeText ? "text-base" : "text-sm"} opacity-75`}
                  >
                    {language === "ar" ? "تذكرني" : "Remember me"}
                  </label>
                </div>

                <button
                  type="button"
                  className={`${largeText ? "text-base" : "text-sm"} text-blue-600 hover:underline`}
                >
                  {language === "ar" ? "نسيت كلمة المرور؟" : "Forgot password?"}
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 ${
                  highContrast
                    ? "bg-yellow-300 text-black hover:bg-yellow-400"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                } transition disabled:opacity-50`}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    {language === "ar"
                      ? "جاري تسجيل الدخول..."
                      : "Logging in..."}
                  </>
                ) : (
                  <>
                    <LogIn size={18} />
                    {language === "ar" ? "تسجيل الدخول" : "Login"}
                  </>
                )}
              </button>
            </form>

            {/* Sign Up Link */}
            <p
              className={`text-center mt-6 ${largeText ? "text-lg" : "text-base"} opacity-75`}
            >
              {language === "ar" ? (
                <>
                  ليس لديك حساب؟{" "}
                  <Link
                    href="/signup"
                    className="text-blue-600 hover:underline font-medium"
                  >
                    إنشاء حساب جديد
                  </Link>
                </>
              ) : (
                <>
                  Don't have an account?{" "}
                  <Link
                    href="/signup"
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </p>

            {/* Help Links */}
            <div className="flex justify-center gap-4 mt-4">
              <Link
                href="/help"
                className="text-sm opacity-50 hover:opacity-100 flex items-center gap-1"
              >
                <HelpCircle size={14} />
                {language === "ar" ? "مساعدة" : "Help"}
              </Link>
              <Link
                href="/privacy"
                className="text-sm opacity-50 hover:opacity-100"
              >
                {language === "ar" ? "الخصوصية" : "Privacy"}
              </Link>
              <Link
                href="/terms"
                className="text-sm opacity-50 hover:opacity-100"
              >
                {language === "ar" ? "الشروط" : "Terms"}
              </Link>
            </div>
          </div>
        </div>

        {/* Right Side - Info Panel */}
        <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 text-white p-12">
          <div className="h-full flex flex-col justify-center max-w-lg mx-auto">
            <h2
              className={`${largeText ? "text-5xl" : "text-4xl"} font-bold mb-6`}
            >
              {language === "ar" ? "مرحباً بعودتك" : "Welcome Back!"}
            </h2>

            <p
              className={`${largeText ? "text-xl" : "text-lg"} mb-8 opacity-90`}
            >
              {language === "ar"
                ? "سجل دخولك للاستفادة من خدماتنا المخصصة للأشخاص ذوي الإعاقة"
                : "Login to access our specialized services for people with disabilities"}
            </p>

            {/* Features List */}
            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-full">
                  <Shield size={20} />
                </div>
                <span>
                  {language === "ar"
                    ? "حماية وأمان لبياناتك"
                    : "Data protection and security"}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-full">
                  <LayoutDashboard size={20} />
                </div>
                <span>
                  {language === "ar"
                    ? "لوحة تحكم للمديرين"
                    : "Admin dashboard access"}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-full">
                  <Smartphone size={20} />
                </div>
                <span>
                  {language === "ar"
                    ? "تجربة مخصصة حسب دورك"
                    : "Role-based personalized experience"}
                </span>
              </div>
            </div>

            {/* Testimonial */}
            <div className="p-6 bg-white/10 rounded-lg">
              <p className="italic mb-4">
                {language === "ar"
                  ? '"منصة رائعة، سهلة الاستخدام وتوفر كل الخدمات التي أحتاجها"'
                  : '"Great platform, easy to use and provides all the services I need"'}
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <User size={20} />
                </div>
                <div>
                  <p className="font-semibold">سارة أحمد</p>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "مستخدمة منذ 2024" : "User since 2024"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .high-contrast {
          background-color: black !important;
          color: #ffd700 !important;
        }

        .high-contrast input {
          background-color: black !important;
          color: #ffd700 !important;
          border-color: #ffd700 !important;
        }

        .high-contrast button:focus {
          outline: 4px solid #ffd700 !important;
        }

        .large-text {
          font-size: 120%;
        }

        .large-text input {
          font-size: 1.2rem;
          padding: 1rem;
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
