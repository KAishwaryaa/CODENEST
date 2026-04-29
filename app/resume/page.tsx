"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  FileText, 
  Sparkles, 
  Download, 
  Copy, 
  History,
  Loader2,
  Check
} from "lucide-react";
import axios from "axios";

import { ResumeHistoryItem } from "@/types";

export default function AIResume() {
  const [jd, setJd] = useState("");
  const [resume, setResume] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<ResumeHistoryItem[]>([]);
  const [copied, setCopied] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedHistory = JSON.parse(localStorage.getItem("resume_history") || "[]");
    const contextJobStr = localStorage.getItem("active_context_job");

    queueMicrotask(() => {
      setHistory(storedHistory);

      // Check for active context job from tracker
      if (contextJobStr) {
        const job = JSON.parse(contextJobStr);
        setJd(`Role: ${job.role}\nCompany: ${job.company}\nDescription: ${job.description}`);
        localStorage.removeItem("active_context_job");
      }
      setIsLoaded(true);
    });
  }, []);

  if (!isLoaded) return null;

  const generateResume = async () => {
    if (!jd.trim()) return;
    setLoading(true);
    setResume("");

    try {
      const profile = JSON.parse(localStorage.getItem("user_profile") || "{}");
      const prompt = `User Profile: ${JSON.stringify(profile)}\n\nJob Description:\n${jd}`;
      
      const response = await axios.post("/api/gemini", {
        prompt,
        type: "resume"
      });

      const newResume = response.data.content;
      setResume(newResume);

      // Save to history
      const historyItem = {
        id: Date.now().toString(),
        jdSnippet: jd.substring(0, 100),
        timestamp: new Date().toISOString(),
        content: newResume
      };
      
      const updatedHistory = [historyItem, ...history];
      setHistory(updatedHistory);
      localStorage.setItem("resume_history", JSON.stringify(updatedHistory));
    } catch (error) {
      console.error("Error generating resume:", error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(resume);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="pt-24 pb-12 px-6 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">AI Resume Builder</h1>
          <p className="text-zinc-400">ATS-optimized resumes tailored to your target role</p>
        </header>

        <div className="glass-card p-6 space-y-4 border-transparent hover:border-accent-purple/30 glow-purple transition-all">
          <div className="flex items-center gap-2 text-accent-purple font-semibold">
            <Sparkles size={18} />
            <span>Target Job Context</span>
          </div>
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste the Job Description or role requirements here..."
            className="w-full h-[300px] bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 text-sm focus:outline-none focus:border-accent-purple transition-all resize-none"
          />
          <button
            onClick={generateResume}
            disabled={loading || !jd.trim()}
            className="w-full py-3 bg-accent-purple text-white font-bold rounded-xl hover:bg-accent-purple/80 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            Generate Tailored Resume
          </button>
        </div>

        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-zinc-400 font-semibold">
            <History size={18} />
            <span>Recent Generations</span>
          </div>
          <div className="space-y-3">
            {history.length > 0 ? history.slice(0, 5).map((item) => (
              <button
                key={item.id}
                onClick={() => setResume(item.content)}
                className="w-full p-3 bg-zinc-900/50 border border-zinc-800 rounded-lg text-left hover:border-accent-purple/50 transition-all group"
              >
                <div className="flex justify-between items-start">
                  <p className="text-xs font-medium text-zinc-300 line-clamp-1 group-hover:text-accent-purple">
                    {item.jdSnippet}...
                  </p>
                  <span className="text-[10px] text-zinc-600">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </button>
            )) : (
              <p className="text-sm text-zinc-600 text-center py-4 italic">No history yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="glass-card p-8 flex flex-col h-full min-h-[600px] border-zinc-800/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <FileText size={20} className="text-accent-purple" />
            <h2 className="font-bold text-lg">AI Generated Draft</h2>
          </div>
          <div className="flex gap-2">
            <button
              onClick={copyToClipboard}
              disabled={!resume}
              className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all disabled:opacity-30"
            >
              {copied ? <Check size={18} className="text-accent-green" /> : <Copy size={18} />}
            </button>
            <button
              disabled={!resume}
              className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all disabled:opacity-30"
            >
              <Download size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-zinc-900/30 rounded-xl border border-zinc-800/50 p-6 overflow-y-auto font-mono text-sm leading-relaxed text-zinc-300 whitespace-pre-wrap">
          {resume ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              {resume}
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-zinc-600 space-y-4">
              <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center border border-zinc-800">
                <FileText size={32} className="opacity-20" />
              </div>
              <p className="text-center max-w-[200px]">
                Enter job details on the left to generate your resume
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
