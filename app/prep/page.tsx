"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle, 
  Brain, 
  Terminal, 
  Users, 
  Sparkles, 
  Loader2,
  Trophy,
  RefreshCw
} from "lucide-react";
import axios from "axios";

import { PrepData } from "@/types";

export default function PrepReadiness() {
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<PrepData | null>(null);
  const [activeCategory, setActiveCategory] = useState<keyof PrepData>("technical");
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedProgress = JSON.parse(localStorage.getItem("readiness_progress") || "[]");
    
    queueMicrotask(() => {
      setCompletedIds(storedProgress);
      setIsLoaded(true);
    });
  }, []);

  if (!isLoaded) return null;

  const generateQuestions = async () => {
    setLoading(true);
    try {
      const profile = JSON.parse(localStorage.getItem("user_profile") || "{}");
      const prompt = `Target Role: ${profile.targetRole || "Software Engineer"}. Generate interview preparation questions for this role.`;
      
      const response = await axios.post("/api/gemini", {
        prompt,
        type: "prep"
      });

      const data = typeof response.data.content === "string" 
        ? JSON.parse(response.data.content) 
        : response.data.content;
      
      setQuestions(data);
    } catch (error) {
      console.error("Error generating prep questions:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleComplete = (id: string) => {
    const updated = completedIds.includes(id)
      ? completedIds.filter(i => i !== id)
      : [...completedIds, id];
    
    setCompletedIds(updated);
    localStorage.setItem("readiness_progress", JSON.stringify(updated));
  };

  const categories = [
    { id: "technical", label: "Technical", icon: Terminal, color: "text-accent-blue" },
    { id: "aptitude", label: "Aptitude", icon: Brain, color: "text-accent-pink" },
    { id: "hr", label: "Behavioral / HR", icon: Users, color: "text-accent-purple" },
  ];

  const currentQuestions = questions ? questions[activeCategory] : [];
  const progressPercent = questions ? Math.round((completedIds.length / (questions.technical.length + questions.aptitude.length + questions.hr.length)) * 100) : 0;

  return (
    <div className="pt-24 pb-12 px-6 max-w-5xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prep Readiness</h1>
          <p className="text-zinc-400">Master your interviews with AI-powered simulations</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Global Progress</p>
            <p className="text-xl font-bold text-accent-green">{progressPercent}%</p>
          </div>
          <button
            onClick={generateQuestions}
            disabled={loading}
            className="px-6 py-2.5 bg-accent-green text-black font-bold rounded-xl hover:bg-accent-green/80 transition-all flex items-center gap-2 glow-green disabled:opacity-50"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
            {questions ? "Regenerate" : "Start Prep"}
          </button>
        </div>
      </header>

      {!questions && !loading ? (
        <div className="py-24 glass-card flex flex-col items-center justify-center text-center gap-6 border-dashed border-2 border-zinc-800">
          <div className="w-20 h-20 rounded-full bg-accent-green/10 flex items-center justify-center text-accent-green border border-accent-green/20">
            <Trophy size={40} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Ready to level up?</h2>
            <p className="text-zinc-400 max-w-md">Click the button above to generate a custom interview preparation plan based on your target role.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Nav */}
          <div className="lg:col-span-1 space-y-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as keyof PrepData)}
                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                  activeCategory === cat.id 
                  ? "bg-zinc-900 border-zinc-700 text-white" 
                  : "bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <cat.icon size={18} className={activeCategory === cat.id ? cat.color : ""} />
                  <span className="font-bold text-sm">{cat.label}</span>
                </div>
                {questions && (
                  <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded-full">
                    {questions[cat.id as keyof PrepData].length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Question Feed */}
          <div className="lg:col-span-3 space-y-4">
            {loading ? (
              <div className="h-[400px] flex flex-col items-center justify-center text-zinc-500 gap-4">
                <Loader2 size={40} className="animate-spin text-accent-green" />
                <p className="animate-pulse">Curating interview modules...</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  {currentQuestions.map((item, i: number) => {
                    const id = `${activeCategory}-${i}`;
                    const isDone = completedIds.includes(id);
                    
                    return (
                      <div 
                        key={id}
                        className={`glass-card p-6 space-y-4 transition-all border-l-4 ${
                          isDone ? "border-l-accent-green bg-accent-green/5" : "border-l-zinc-800"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-bold text-lg leading-tight">{item.q}</h3>
                          <button
                            onClick={() => toggleComplete(id)}
                            className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                              isDone ? "bg-accent-green text-black" : "bg-zinc-900 text-zinc-600 border border-zinc-800 hover:border-accent-green"
                            }`}
                          >
                            <CheckCircle size={18} />
                          </button>
                        </div>
                        
                        <div className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50">
                          <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Sparkles size={12} className="text-accent-green" /> Suggested Approach
                          </p>
                          <p className="text-sm text-zinc-400 leading-relaxed">
                            {item.a}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
