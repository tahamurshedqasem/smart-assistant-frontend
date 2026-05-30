"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Mic, ShieldCheck, Sparkles } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-blue-600 to-purple-700 text-white">
      {/* Animated Glow Background */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-500 rounded-full blur-[120px] opacity-40 animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-400 rounded-full blur-[120px] opacity-30 animate-pulse"></div>

      <div className="max-w-7xl mx-auto px-6 py-28 grid md:grid-cols-2 gap-16 items-center relative z-10">
        {/* LEFT CONTENT */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight">
            Your Smart{" "}
            <span className="text-yellow-300 drop-shadow-lg">
              Voice Assistant
            </span>
          </h1>

          <p className="mt-6 text-lg md:text-xl text-blue-100 max-w-xl leading-relaxed">
            Navigate, explore, and control your experience using intelligent
            voice commands. Built for accessibility, simplicity, and power.
          </p>

          {/* Buttons */}
          <div className="mt-10 flex flex-wrap gap-5">
            <Link
              href="/services"
              className="px-7 py-3 bg-white text-indigo-700 font-semibold rounded-2xl shadow-xl hover:scale-105 hover:shadow-2xl transition-all duration-300"
            >
              Explore Services
            </Link>

            <Link
              href="/signup"
              className="px-7 py-3 border border-white/70 backdrop-blur-lg rounded-2xl hover:bg-white hover:text-indigo-700 transition-all duration-300"
            >
              Get Started
            </Link>
          </div>

          {/* Feature Row */}
          <div className="mt-12 flex flex-wrap gap-8 text-blue-100">
            <div className="flex items-center gap-2">
              <Mic size={20} />
              Voice Navigation
            </div>

            <div className="flex items-center gap-2">
              <ShieldCheck size={20} />
              Secure Experience
            </div>

            <div className="flex items-center gap-2">
              <Sparkles size={20} />
              AI Powered
            </div>
          </div>
        </motion.div>

        {/* RIGHT SIDE GLASS CARD */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="flex justify-center"
        >
          <div className="relative w-80 h-96 md:w-96 md:h-[450px] bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl flex items-center justify-center overflow-hidden">
            {/* Subtle Shine */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-30"></div>

            {/* Mic Icon */}
            <Mic size={130} className="text-white z-10" />

            {/* Animated Waves */}
            <div className="absolute w-52 h-52 border border-white/30 rounded-full animate-ping"></div>
            <div className="absolute w-72 h-72 border border-white/20 rounded-full animate-pulse"></div>
          </div>
        </motion.div>
      </div>

      {/* Smooth Bottom Curve */}
      <svg
        className="absolute bottom-0 left-0 w-full z-0"
        viewBox="0 0 1440 320"
      >
        <path
          fill="rgba(255,255,255,0.2)"
          d="M0,224L80,218.7C160,213,320,203,480,192C640,181,800,171,960,176C1120,181,1280,203,1360,213.3L1440,224V320H0Z"
        ></path>
      </svg>
    </section>
  );
}
