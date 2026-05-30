"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import axios from "axios";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  CheckCircle,
  AlertCircle,
  UserPlus,
  Chrome,
  Facebook,
  Github,
} from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [language, setLanguage] = useState("ar");
  const [apiError, setApiError] = useState("");

  // API Base URL
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://smart-assistant-production.up.railway.app/api";

  // Toggle language
  const toggleLanguage = () => {
    setLanguage((lang) => (lang === "ar" ? "en" : "ar"));
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = language === "ar" ? "الاسم مطلوب" : "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email =
        language === "ar" ? "البريد الإلكتروني مطلوب" : "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email =
        language === "ar" ? "بريد إلكتروني غير صحيح" : "Invalid email";
    }

    if (!formData.phone.trim()) {
      newErrors.phone =
        language === "ar" ? "رقم الهاتف مطلوب" : "Phone is required";
    }

    if (!formData.password) {
      newErrors.password =
        language === "ar" ? "كلمة المرور مطلوبة" : "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password =
        language === "ar"
          ? "كلمة المرور يجب أن تكون 6 أحرف على الأقل"
          : "Password must be at least 6 characters";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword =
        language === "ar"
          ? "كلمة المرور غير متطابقة"
          : "Passwords do not match";
    }

    if (!agreeTerms) {
      newErrors.terms =
        language === "ar"
          ? "يجب الموافقة على الشروط"
          : "You must agree to terms";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    setApiError("");
  };

  // Handle email/password signup with Laravel API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (validateForm()) {
      setIsLoading(true);

      try {
        // Register user with Laravel API
        const response = await axios.post(`${API_URL}/register`, {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
        });

        if (response.data.token) {
          // Store token in localStorage
          localStorage.setItem("auth_token", response.data.token);
          localStorage.setItem("user", JSON.stringify(response.data.user));

          // Redirect to home page
          router.push("/");
        }
      } catch (error) {
        console.error("Registration error:", error);
        if (error.response?.data?.error) {
          setApiError(error.response.data.error);
        } else if (error.response?.data?.errors) {
          // Handle validation errors from backend
          const backendErrors = error.response.data.errors;
          const newErrors = {};
          Object.keys(backendErrors).forEach((key) => {
            newErrors[key] = backendErrors[key][0];
          });
          setErrors(newErrors);
        } else {
          setApiError(
            language === "ar"
              ? "حدث خطأ في التسجيل. يرجى المحاولة مرة أخرى"
              : "Registration failed. Please try again",
          );
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Handle Google sign in with NextAuth
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setApiError("");

    try {
      const result = await signIn("google", {
        callbackUrl: "/home",
        redirect: true,
      });

      if (result?.error) {
        setApiError(
          language === "ar"
            ? "فشل التسجيل باستخدام Google"
            : "Google sign up failed",
        );
      }
    } catch (error) {
      console.error("Google sign in error:", error);
      setApiError(
        language === "ar"
          ? "حدث خطأ في الاتصال بخدمة Google"
          : "Error connecting to Google",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Facebook sign in
  const handleFacebookSignIn = async () => {
    setIsLoading(true);
    setApiError("");

    try {
      const result = await signIn("facebook", {
        callbackUrl: "/home",
        redirect: true,
      });

      if (result?.error) {
        setApiError(
          language === "ar"
            ? "فشل التسجيل باستخدام Facebook"
            : "Facebook sign up failed",
        );
      }
    } catch (error) {
      console.error("Facebook sign in error:", error);
      setApiError(
        language === "ar"
          ? "حدث خطأ في الاتصال بخدمة Facebook"
          : "Error connecting to Facebook",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle GitHub sign in
  const handleGithubSignIn = async () => {
    setIsLoading(true);
    setApiError("");

    try {
      const result = await signIn("github", {
        callbackUrl: "/home",
        redirect: true,
      });

      if (result?.error) {
        setApiError(
          language === "ar"
            ? "فشل التسجيل باستخدام GitHub"
            : "GitHub sign up failed",
        );
      }
    } catch (error) {
      console.error("GitHub sign in error:", error);
      setApiError(
        language === "ar"
          ? "حدث خطأ في الاتصال بخدمة GitHub"
          : "Error connecting to GitHub",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen ${language === "ar" ? "font-sans" : ""}`}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      {/* Language Toggle */}
      <div className="absolute top-4 left-4 z-10">
        <button
          onClick={toggleLanguage}
          className="px-3 py-1 bg-gray-200 rounded-lg text-sm hover:bg-gray-300 transition"
        >
          {language === "ar" ? "English" : "العربية"}
        </button>
      </div>

      <div className="flex min-h-screen">
        {/* Left Side - Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
          <div className="max-w-md w-full">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2">
                {language === "ar" ? "إنشاء حساب جديد" : "Create Account"}
              </h1>
              <p className="text-gray-600">
                {language === "ar"
                  ? "انضم إلينا للوصول إلى جميع الخدمات"
                  : "Join us to access all services"}
              </p>
            </div>

            {/* API Error Message */}
            {apiError && (
              <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg flex items-center gap-3">
                <AlertCircle size={20} />
                <span>{apiError}</span>
                <button
                  onClick={() => setApiError("")}
                  className="mr-auto text-red-700"
                >
                  ×
                </button>
              </div>
            )}

            {/* Social Signup Buttons */}
            <div className="space-y-3 mb-6">
              <button
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
              >
                <Chrome size={20} />
                <span>
                  {language === "ar"
                    ? "التسجيل باستخدام Google"
                    : "Sign up with Google"}
                </span>
              </button>

              <button
                onClick={handleFacebookSignIn}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                <Facebook size={20} />
                <span>
                  {language === "ar"
                    ? "التسجيل باستخدام Facebook"
                    : "Sign up with Facebook"}
                </span>
              </button>

              <button
                onClick={handleGithubSignIn}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition disabled:opacity-50"
              >
                <Github size={20} />
                <span>
                  {language === "ar"
                    ? "التسجيل باستخدام GitHub"
                    : "Sign up with GitHub"}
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

            {/* Signup Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  {language === "ar" ? "الاسم الكامل" : "Full Name"}
                </label>
                <div className="relative">
                  <User
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={
                      language === "ar"
                        ? "أدخل اسمك الكامل"
                        : "Enter your full name"
                    }
                    className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.name ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                </div>
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle size={14} />
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  {language === "ar" ? "البريد الإلكتروني" : "Email"}
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={
                      language === "ar"
                        ? "أدخل بريدك الإلكتروني"
                        : "Enter your email"
                    }
                    className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.email ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle size={14} />
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Phone Field */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  {language === "ar" ? "رقم الهاتف" : "Phone Number"}
                </label>
                <div className="relative">
                  <Phone
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder={
                      language === "ar" ? "05xxxxxxxx" : "05xxxxxxxx"
                    }
                    className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.phone ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                </div>
                {errors.phone && (
                  <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle size={14} />
                    {errors.phone}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  {language === "ar" ? "كلمة المرور" : "Password"}
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder={
                      language === "ar" ? "أدخل كلمة المرور" : "Enter password"
                    }
                    className={`w-full pl-10 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.password ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle size={14} />
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password Field */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  {language === "ar" ? "تأكيد كلمة المرور" : "Confirm Password"}
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder={
                      language === "ar"
                        ? "أعد إدخال كلمة المرور"
                        : "Confirm password"
                    }
                    className={`w-full pl-10 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.confirmPassword
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle size={14} />
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Terms Agreement */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="terms" className="text-sm text-gray-600">
                  {language === "ar" ? (
                    <>
                      أوافق على{" "}
                      <Link
                        href="/terms"
                        className="text-blue-600 hover:underline"
                      >
                        الشروط والأحكام
                      </Link>
                    </>
                  ) : (
                    <>
                      I agree to the{" "}
                      <Link
                        href="/terms"
                        className="text-blue-600 hover:underline"
                      >
                        Terms and Conditions
                      </Link>
                    </>
                  )}
                </label>
              </div>
              {errors.terms && (
                <p className="text-red-500 text-sm flex items-center gap-1">
                  <AlertCircle size={14} />
                  {errors.terms}
                </p>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    {language === "ar" ? "جاري التسجيل..." : "Signing up..."}
                  </>
                ) : (
                  <>
                    <UserPlus size={18} />
                    {language === "ar" ? "إنشاء حساب" : "Sign Up"}
                  </>
                )}
              </button>
            </form>

            {/* Login Link */}
            <p className="text-center mt-6 text-gray-600">
              {language === "ar" ? (
                <>
                  لديك حساب بالفعل؟{" "}
                  <Link href="/login" className="text-blue-600 hover:underline">
                    تسجيل الدخول
                  </Link>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <Link href="/login" className="text-blue-600 hover:underline">
                    Login
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Right Side - Image/Info */}
        <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 text-white p-12">
          <div className="h-full flex flex-col justify-center max-w-lg mx-auto">
            <h2 className="text-4xl font-bold mb-6">
              {language === "ar"
                ? "مرحباً بك في منصتنا"
                : "Welcome to Our Platform"}
            </h2>

            <p className="text-xl mb-8 opacity-90">
              {language === "ar"
                ? "منصة متكاملة لخدمات إمكانية الوصول للأشخاص ذوي الإعاقة"
                : "A comprehensive platform for accessibility services for people with disabilities"}
            </p>

            {/* Features List */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle size={20} className="text-green-300" />
                <span>
                  {language === "ar"
                    ? "خدمات مخصصة لاحتياجاتك"
                    : "Services tailored to your needs"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle size={20} className="text-green-300" />
                <span>
                  {language === "ar"
                    ? "واجهة سهلة الاستخدام"
                    : "User-friendly interface"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle size={20} className="text-green-300" />
                <span>
                  {language === "ar"
                    ? "دعم فني متواصل"
                    : "24/7 technical support"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle size={20} className="text-green-300" />
                <span>
                  {language === "ar"
                    ? "أمان وخصوصية تامة"
                    : "Complete security and privacy"}
                </span>
              </div>
            </div>

            {/* Testimonial */}
            <div className="mt-12 p-6 bg-white/10 rounded-lg">
              <p className="italic mb-4">
                {language === "ar"
                  ? '"منصة رائعة ساعدتني في الوصول للخدمات التي أحتاجها بكل سهولة"'
                  : '"Great platform that helped me access the services I need with ease"'}
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <User size={20} />
                </div>
                <div>
                  <p className="font-semibold">أحمد محمد</p>
                  <p className="text-sm opacity-75">
                    {language === "ar" ? "مستخدم منذ 2024" : "User since 2024"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
