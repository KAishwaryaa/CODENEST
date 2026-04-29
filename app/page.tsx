"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Briefcase, ArrowRight } from "lucide-react";

export default function LandingPage() {
  const [name, setName] = useState("");
  const router = useRouter();

  useEffect(() => {
    const profile = localStorage.getItem("user_profile");
    if (profile) {
      router.push("/dashboard");
    }
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const profile = {
      name: name.trim(),
      email: "",
      targetRole: "",
      location: "",
      skills: [],
    };

    localStorage.setItem("user_profile", JSON.stringify(profile));
    router.push("/dashboard");
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-black">
      {/* Starry radial gradient background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-accent-blue)_0%,_transparent_50%)] opacity-20 blur-[100px]" />
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150" />
      
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="z-10 w-full max-w-md p-8"
      >
        <div className="glass-panel p-10 flex flex-col items-center text-center gap-6 group hover:border-accent-blue/50 transition-colors duration-500">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="w-20 h-20 rounded-2xl bg-accent-blue flex items-center justify-center glow-blue mb-4"
          >
            <Briefcase size={40} className="text-white" />
          </motion.div>

          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
              KodNest <span className="text-accent-blue">Careers</span>
            </h1>
            <p className="text-zinc-400 text-lg">Your AI-Powered Job Search Copilot</p>
          </div>

          <form onSubmit={handleSubmit} className="w-full space-y-4 mt-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Enter your Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-900/50 border border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-blue/50 focus:border-accent-blue/50 transition-all text-white placeholder:text-zinc-600"
                required
              />
            </div>
            
            <button
              type="submit"
              className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-accent-blue hover:text-white transition-all duration-300 flex items-center justify-center gap-2 group/btn"
            >
              Get Started
              <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
            </button>
          </form>

          <p className="text-zinc-500 text-xs mt-4">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </motion.div>

      {/* Animated decorative elements */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-1/4 -left-20 w-64 h-64 rounded-full bg-accent-purple/20 blur-[100px]"
      />
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.1, 0.3, 0.1],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
        className="absolute bottom-1/4 -right-20 w-80 h-80 rounded-full bg-accent-pink/20 blur-[100px]"
      />
    </div>
  );
}
