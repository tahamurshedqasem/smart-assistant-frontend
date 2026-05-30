"use client";

import { motion } from "framer-motion";
import { Mic, Accessibility, ShieldCheck, Sparkles } from "lucide-react";

export default function AboutSection() {
  return (
    <section
      className="relative py-24 bg-white overflow-hidden"
      aria-labelledby="about-heading"
    >
      {/* Background Glow */}
      <div className="absolute -top-32 right-0 w-96 h-96 bg-blue-200 rounded-full blur-[120px] opacity-30"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-200 rounded-full blur-[120px] opacity-30"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2
            id="about-heading"
            className="text-4xl md:text-5xl font-extrabold text-gray-800"
          >
            About <span className="text-blue-600">Smart Assistant</span>
          </h2>

          <p className="mt-6 text-lg text-gray-600 max-w-3xl mx-auto">
            Smart Assistant is designed to make navigation easier and more
            accessible using intelligent voice technology. Our mission is to
            empower users of all abilities with a seamless digital experience.
          </p>
        </motion.div>

        {/* Content Grid */}
        <div className="grid md:grid-cols-2 gap-16 items-center">
          {/* Left Side - Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h3 className="text-2xl font-semibold text-gray-800">
              Built for Accessibility & Innovation
            </h3>

            <p className="text-gray-600 leading-relaxed">
              Our platform integrates AI-powered voice recognition to help users
              navigate websites hands-free. Whether you're browsing services,
              managing your profile, or exploring recommendations — your voice
              becomes your control.
            </p>

            <p className="text-gray-600 leading-relaxed">
              Designed with inclusivity in mind, Smart Assistant ensures users
              with disabilities have equal access to digital tools in a simple,
              intuitive way.
            </p>
          </motion.div>

          {/* Right Side - Feature Cards */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="grid sm:grid-cols-2 gap-6"
          >
            <FeatureCard
              icon={<Mic size={28} />}
              title="Voice Navigation"
              description="Control the entire platform using intelligent voice commands."
            />

            <FeatureCard
              icon={<Accessibility size={28} />}
              title="Accessible Design"
              description="Optimized for users with disabilities and diverse needs."
            />

            <FeatureCard
              icon={<ShieldCheck size={28} />}
              title="Secure Experience"
              description="Built with security and privacy as top priorities."
            />

            <FeatureCard
              icon={<Sparkles size={28} />}
              title="AI Powered"
              description="Smart recognition technology that adapts to your needs."
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ================= Feature Card ================= */

function FeatureCard({ icon, title, description }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="text-blue-600 mb-4">{icon}</div>

      <h4 className="text-lg font-semibold text-gray-800 mb-2">{title}</h4>

      <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
    </div>
  );
}
