"use client";

import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Globe,
  MessageCircle,
  Copy,
  Check,
} from "lucide-react";
import { useState } from "react";

export default function ContactInfo({ language = "ar", highContrast = false }) {
  const [copied, setCopied] = useState(null);

  const contactDetails = [
    {
      id: "phone",
      icon: Phone,
      title: language === "ar" ? "الهاتف" : "Phone",
      value: "800 123 4567",
      action: "tel:8001234567",
      color: "text-green-600",
    },
    {
      id: "email",
      icon: Mail,
      title: language === "ar" ? "البريد الإلكتروني" : "Email",
      value: "support@smartassist.com",
      action: "mailto:support@smartassist.com",
      color: "text-blue-600",
    },
    {
      id: "address",
      icon: MapPin,
      title: language === "ar" ? "العنوان" : "Address",
      value:
        language === "ar"
          ? "الرياض، المملكة العربية السعودية"
          : "Riyadh, Saudi Arabia",
      action: "https://maps.google.com/?q=Riyadh+Saudi+Arabia",
      color: "text-red-600",
    },
    {
      id: "hours",
      icon: Clock,
      title: language === "ar" ? "ساعات العمل" : "Working Hours",
      value:
        language === "ar"
          ? "السبت - الخميس ٩ ص - ٩ م"
          : "Sat - Thu 9 AM - 9 PM",
      color: "text-purple-600",
    },
  ];

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-bold`}>
        {language === "ar" ? "معلومات الاتصال" : "Contact Information"}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {contactDetails.map((detail) => {
          const Icon = detail.icon;
          return (
            <div
              key={detail.id}
              className={`p-4 ${highContrast ? "border border-yellow-300" : "border"} rounded-lg hover:shadow-md transition`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 ${highContrast ? "bg-yellow-300 text-black" : "bg-gray-100"} rounded-full`}
                  >
                    <Icon
                      size={20}
                      className={!highContrast ? detail.color : ""}
                    />
                  </div>
                  <div>
                    <p className="text-sm opacity-50">{detail.title}</p>
                    {detail.action ? (
                      <a
                        href={detail.action}
                        target={detail.id === "address" ? "_blank" : undefined}
                        rel={
                          detail.id === "address"
                            ? "noopener noreferrer"
                            : undefined
                        }
                        className="font-semibold hover:underline"
                      >
                        {detail.value}
                      </a>
                    ) : (
                      <p className="font-semibold">{detail.value}</p>
                    )}
                  </div>
                </div>

                {detail.id !== "hours" && (
                  <button
                    onClick={() => handleCopy(detail.value, detail.id)}
                    className="p-1 hover:bg-gray-100 rounded"
                    title={language === "ar" ? "نسخ" : "Copy"}
                  >
                    {copied === detail.id ? (
                      <Check size={16} className="text-green-500" />
                    ) : (
                      <Copy size={16} />
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Contact Buttons */}
      <div className="flex flex-wrap gap-3 mt-6">
        <a
          href="tel:8001234567"
          className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            highContrast
              ? "border border-yellow-300 hover:bg-yellow-300 hover:text-black"
              : "bg-green-600 text-white hover:bg-green-700"
          }`}
        >
          <Phone size={18} />
          <span>{language === "ar" ? "اتصال مباشر" : "Call Now"}</span>
        </a>

        <a
          href="mailto:support@smartassist.com"
          className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            highContrast
              ? "border border-yellow-300 hover:bg-yellow-300 hover:text-black"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          <Mail size={18} />
          <span>{language === "ar" ? "إرسال بريد" : "Send Email"}</span>
        </a>

        <button
          onClick={() => window.open("https://wa.me/9668001234567")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            highContrast
              ? "border border-yellow-300 hover:bg-yellow-300 hover:text-black"
              : "bg-green-500 text-white hover:bg-green-600"
          }`}
        >
          <MessageCircle size={18} />
          <span>WhatsApp</span>
        </button>
      </div>
    </div>
  );
}
