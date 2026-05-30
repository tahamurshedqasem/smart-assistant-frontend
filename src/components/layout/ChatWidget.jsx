"use client";

import { useState, useRef, useEffect } from "react";
import {
  MessageCircle,
  X,
  Send,
  User,
  Bot,
  Mic,
  Paperclip,
  Check,
  Clock,
} from "lucide-react";

export default function ChatWidget({ language = "ar", highContrast = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Initial welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 1,
          text:
            language === "ar"
              ? "مرحباً! كيف يمكنني مساعدتك اليوم؟"
              : "Hello! How can I help you today?",
          sender: "bot",
          timestamp: new Date(),
        },
      ]);
    }
  }, [language]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height =
        Math.min(inputRef.current.scrollHeight, 120) + "px";
    }
  }, [inputMessage]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsTyping(true);

    // Simulate bot typing
    setTimeout(() => {
      const botResponse = generateBotResponse(inputMessage, language);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: botResponse,
          sender: "bot",
          timestamp: new Date(),
        },
      ]);
      setIsTyping(false);
    }, 1500);
  };

  const generateBotResponse = (message, lang) => {
    const msg = message.toLowerCase();

    // Common questions and answers
    if (
      msg.includes("service") ||
      msg.includes("خدمة") ||
      msg.includes("خدمات")
    ) {
      return lang === "ar"
        ? "نقدم العديد من الخدمات مثل: التدريب على التنقل، تعليم برايل، التقنيات المساعدة، والدعم الفني. يمكنك تصفح الخدمات من القائمة الرئيسية."
        : "We offer various services including: mobility training, Braille education, assistive technologies, and technical support. You can browse services from the main menu.";
    }

    if (
      msg.includes("booking") ||
      msg.includes("حجز") ||
      msg.includes("موعد")
    ) {
      return lang === "ar"
        ? "لحجز موعد، انتقل إلى صفحة الخدمات، اختر الخدمة المناسبة، ثم اضغط على 'احجز الآن'. سنقوم بتأكيد حجزك خلال 24 ساعة."
        : "To book an appointment, go to the Services page, select the appropriate service, then click 'Book Now'. We'll confirm your booking within 24 hours.";
    }

    if (msg.includes("price") || msg.includes("سعر") || msg.includes("تكلفة")) {
      return lang === "ar"
        ? "تختلف الأسعار حسب الخدمة. بعض الخدمات مجانية وبعضها مدعوم. يرجى زيارة صفحة الخدمة المحددة لمعرفة التفاصيل."
        : "Prices vary by service. Some services are free and some are subsidized. Please visit the specific service page for details.";
    }

    if (
      msg.includes("contact") ||
      msg.includes("اتصال") ||
      msg.includes("تواصل")
    ) {
      return lang === "ar"
        ? "يمكنك التواصل معنا عبر:\n📞 الهاتف: 800 123 4567\n📧 البريد: support@smartassist.com\n🕒 أوقات العمل: ٩ صباحاً - ٩ مساءً"
        : "You can contact us via:\n📞 Phone: 800 123 4567\n📧 Email: support@smartassist.com\n🕒 Working hours: 9 AM - 9 PM";
    }

    if (
      msg.includes("help") ||
      msg.includes("مساعدة") ||
      msg.includes("مساعدة")
    ) {
      return lang === "ar"
        ? "يمكنني مساعدتك في:\n• معلومات عن الخدمات\n• حجز المواعيد\n• الاستفسار عن الأسعار\n• التواصل مع الدعم الفني\n• حل المشكلات التقنية"
        : "I can help you with:\n• Service information\n• Booking appointments\n• Price inquiries\n• Contacting support\n• Technical issues";
    }

    if (msg.includes("thank") || msg.includes("شكر")) {
      return lang === "ar"
        ? "العفو! هل هناك شيء آخر يمكنني مساعدتك به؟"
        : "You're welcome! Is there anything else I can help you with?";
    }

    // Default response
    return lang === "ar"
      ? "شكراً لسؤالك. سأقوم بتحويلك إلى أحد ممثلي الدعم الفني للمساعدة بشكل أفضل. أو يمكنك الاتصال بنا مباشرة على 800 123 4567"
      : "Thank you for your question. I'll connect you with a support representative for better assistance. Or you can call us directly at 800 123 4567";
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const buttonClass = highContrast
    ? "bg-yellow-300 text-black hover:bg-yellow-400"
    : "bg-blue-600 text-white hover:bg-blue-700";

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={`fixed bottom-4 right-4 p-4 rounded-full shadow-lg ${buttonClass} transition-all hover:scale-110 z-50`}
          aria-label={language === "ar" ? "فتح المحادثة" : "Open chat"}
        >
          <MessageCircle size={24} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          className={`fixed bottom-4 right-4 w-96 h-[600px] ${highContrast ? "bg-black border-2 border-yellow-300" : "bg-white"} rounded-lg shadow-2xl flex flex-col z-50`}
        >
          {/* Header */}
          <div
            className={`p-4 ${highContrast ? "border-b border-yellow-300" : "border-b"} flex items-center justify-between`}
          >
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <h3 className="font-bold">
                {language === "ar" ? "الدعم الفني" : "Technical Support"}
              </h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === "user" ? "justify-start" : "justify-end"}`}
              >
                <div
                  className={`flex gap-2 max-w-[80%] ${message.sender === "user" ? "flex-row" : "flex-row-reverse"}`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.sender === "user"
                        ? highContrast
                          ? "bg-yellow-300 text-black"
                          : "bg-blue-600 text-white"
                        : highContrast
                          ? "bg-yellow-300 text-black"
                          : "bg-gray-600 text-white"
                    }`}
                  >
                    {message.sender === "user" ? (
                      <User size={16} />
                    ) : (
                      <Bot size={16} />
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div>
                    <div
                      className={`p-3 rounded-lg ${
                        message.sender === "user"
                          ? highContrast
                            ? "bg-yellow-300 text-black"
                            : "bg-blue-600 text-white"
                          : highContrast
                            ? "bg-gray-800 text-yellow-300 border border-yellow-300"
                            : "bg-gray-100"
                      }`}
                    >
                      <p className="whitespace-pre-line">{message.text}</p>
                    </div>
                    <div
                      className={`flex items-center gap-1 mt-1 text-xs opacity-50 ${
                        message.sender === "user"
                          ? "justify-start"
                          : "justify-end"
                      }`}
                    >
                      <span>{formatTime(message.timestamp)}</span>
                      {message.sender === "user" && <Check size={12} />}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-end">
                <div className="flex items-center gap-2">
                  <div
                    className={`p-3 rounded-lg ${highContrast ? "bg-gray-800 border border-yellow-300" : "bg-gray-100"}`}
                  >
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.4s" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div
            className={`p-4 ${highContrast ? "border-t border-yellow-300" : "border-t"}`}
          >
            <div className="flex items-end gap-2">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder={
                    language === "ar"
                      ? "اكتب رسالتك هنا..."
                      : "Type your message here..."
                  }
                  className={`w-full p-3 pr-10 rounded-lg border-2 resize-none max-h-32 ${
                    highContrast
                      ? "bg-black text-yellow-300 border-yellow-300"
                      : "border-gray-300 focus:border-blue-500"
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  rows="1"
                />
                <button
                  onClick={() => {
                    /* Handle file attachment */
                  }}
                  className="absolute left-2 bottom-3 text-gray-400 hover:text-gray-600"
                >
                  <Paperclip size={18} />
                </button>
              </div>
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim()}
                className={`p-3 rounded-lg ${buttonClass} disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <Send size={18} />
              </button>
            </div>

            {/* Quick Actions */}
            <div className="flex gap-2 mt-3">
              <button
                onClick={() =>
                  setInputMessage(
                    language === "ar"
                      ? "أريد حجز موعد"
                      : "I want to book an appointment",
                  )
                }
                className={`text-xs px-2 py-1 rounded ${
                  highContrast
                    ? "border border-yellow-300 hover:bg-yellow-300 hover:text-black"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                {language === "ar" ? "📅 حجز موعد" : "📅 Book"}
              </button>
              <button
                onClick={() =>
                  setInputMessage(language === "ar" ? "الأسعار" : "Prices")
                }
                className={`text-xs px-2 py-1 rounded ${
                  highContrast
                    ? "border border-yellow-300 hover:bg-yellow-300 hover:text-black"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                {language === "ar" ? "💰 الأسعار" : "💰 Prices"}
              </button>
              <button
                onClick={() =>
                  setInputMessage(
                    language === "ar" ? "تواصل مع الدعم" : "Contact support",
                  )
                }
                className={`text-xs px-2 py-1 rounded ${
                  highContrast
                    ? "border border-yellow-300 hover:bg-yellow-300 hover:text-black"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                {language === "ar" ? "📞 اتصل بنا" : "📞 Contact"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
