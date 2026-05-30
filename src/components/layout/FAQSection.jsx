"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";

export default function FAQSection({ language = "ar", highContrast = false }) {
  const [openItems, setOpenItems] = useState([]);

  const faqs = [
    {
      id: 1,
      question:
        language === "ar"
          ? "ما هي الخدمات التي تقدمونها؟"
          : "What services do you offer?",
      answer:
        language === "ar"
          ? "نقدم خدمات متكاملة للأشخاص ذوي الإعاقة البصرية تشمل: التدريب على التنقل، تعليم برايل، التقنيات المساعدة، الاستشارات، والدعم الفني."
          : "We offer comprehensive services for visually impaired individuals including: mobility training, Braille education, assistive technologies, consulting, and technical support.",
    },
    {
      id: 2,
      question:
        language === "ar"
          ? "كيف يمكنني حجز موعد؟"
          : "How can I book an appointment?",
      answer:
        language === "ar"
          ? "يمكنك حجز موعد من خلال: ١) تصفح الخدمات في صفحة الخدمات، ٢) اختيار الخدمة المناسبة، ٣) الضغط على زر 'احجز الآن'، ٤) تعبئة النموذج وتأكيد الحجز."
          : "You can book an appointment by: 1) Browsing services on the Services page, 2) Selecting the appropriate service, 3) Clicking the 'Book Now' button, 4) Filling the form and confirming.",
    },
    {
      id: 3,
      question:
        language === "ar" ? "هل الخدمات مجانية؟" : "Are the services free?",
      answer:
        language === "ar"
          ? "بعض الخدمات مجانية وبعضها برسوم رمزية. نوفر أيضاً دعماً مالياً للمحتاجين. يرجى التواصل معنا للاستفسار عن التفاصيل."
          : "Some services are free and some have nominal fees. We also provide financial support for those in need. Please contact us for details.",
    },
    {
      id: 4,
      question:
        language === "ar"
          ? "ما هي أوقات العمل؟"
          : "What are your working hours?",
      answer:
        language === "ar"
          ? "أوقات العمل: السبت - الخميس من ٩ صباحاً إلى ٩ مساءً. الجمعة مغلق."
          : "Working hours: Saturday - Thursday from 9 AM to 9 PM. Friday closed.",
    },
    {
      id: 5,
      question:
        language === "ar"
          ? "كيف يمكنني التواصل مع الدعم الفني؟"
          : "How can I contact technical support?",
      answer:
        language === "ar"
          ? "يمكنك التواصل عبر: الهاتف: ٨٠٠ ١٢٣ ٤٥٦٧، البريد الإلكتروني: support@smartassist.com، أو عبر خاصية المحادثة المباشرة في الموقع."
          : "You can contact us via: Phone: 800 123 4567, Email: support@smartassist.com, or through the live chat feature on the website.",
    },
  ];

  const toggleItem = (id) => {
    setOpenItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-6">
        <HelpCircle
          size={24}
          className={highContrast ? "text-yellow-300" : "text-blue-600"}
        />
        <h2 className={`text-2xl font-bold`}>
          {language === "ar" ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
        </h2>
      </div>

      {faqs.map((faq) => (
        <div
          key={faq.id}
          className={`${highContrast ? "border border-yellow-300" : "border"} rounded-lg overflow-hidden`}
        >
          <button
            onClick={() => toggleItem(faq.id)}
            className={`w-full p-4 text-left flex items-center justify-between ${
              highContrast ? "hover:bg-gray-900" : "hover:bg-gray-50"
            }`}
          >
            <span className="font-semibold">{faq.question}</span>
            {openItems.includes(faq.id) ? (
              <ChevronUp size={20} />
            ) : (
              <ChevronDown size={20} />
            )}
          </button>

          {openItems.includes(faq.id) && (
            <div
              className={`p-4 ${highContrast ? "border-t border-yellow-300 bg-gray-900" : "border-t bg-gray-50"}`}
            >
              <p>{faq.answer}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
