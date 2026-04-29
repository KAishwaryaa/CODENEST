"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Mail, 
  Trash2, 
  Briefcase,
  ExternalLink,
  X,
  Loader2,
  Check
} from "lucide-react";

import { Job } from "@/types";

const COLUMNS: Job["status"][] = ["Saved", "Applied", "Interview", "Offer", "Rejected"];

export default function AppTracker() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [emailType, setEmailType] = useState("Cold");
  const [generatedEmail, setGeneratedEmail] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const [newJob, setNewJob] = useState<Omit<Job, "id" | "date">>({
    title: "",
    company: "",
    location: "",
    url: "",
    status: "Saved"
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedJobs = JSON.parse(localStorage.getItem("my_jobs") || "[]");
    
    queueMicrotask(() => {
      setJobs(storedJobs);
      setIsLoaded(true);
    });
  }, []);

  if (!isLoaded) return null;

  const saveJobs = (updatedJobs: Job[]) => {
    setJobs(updatedJobs);
    localStorage.setItem("my_jobs", JSON.stringify(updatedJobs));
  };

  const addJob = (e: React.FormEvent) => {
    e.preventDefault();
    const job: Job = {
      ...newJob,
      id: Date.now().toString(),
      date: new Date().toISOString()
    };
    saveJobs([job, ...jobs]);
    setNewJob({ title: "", company: "", location: "", url: "", status: "Saved" });
    setIsModalOpen(false);
  };

  const deleteJob = (id: string) => {
    saveJobs(jobs.filter(j => j.id !== id));
  };

  const moveJob = (id: string, newStatus: Job["status"]) => {
    saveJobs(jobs.map(j => j.id === id ? { ...j, status: newStatus } : j));
  };

  const generateEmail = async (job: Job | null, type: string) => {
    if (!job) return;
    setSelectedJob(job);
    setEmailType(type);
    setIsEmailModalOpen(true);
    setIsGenerating(true);
    setGeneratedEmail("");

    try {
      // In a real app, this would call our API
      // For now, we simulate the generation
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      let email = "";
      if (type === "Cold") {
        email = `Subject: Inquiry regarding ${job.title} role at ${job.company}\n\nDear Hiring Manager,\n\nI am writing to express my strong interest in the ${job.title} position at ${job.company}. With my background in software development and my passion for building modern web applications, I am confident that I would be a valuable asset to your team...\n\nBest regards,\n[Your Name]`;
      } else if (type === "Follow-up") {
        email = `Subject: Follow-up: ${job.title} application\n\nHi team,\n\nI hope this email finds you well. I'm following up on my application for the ${job.title} position. I'm still very excited about the opportunity to join ${job.company} and would love to hear about the next steps in the process...\n\nBest,\n[Your Name]`;
      } else {
        email = `Subject: Thank you - ${job.title} Interview\n\nDear Interviewer,\n\nThank you so much for the opportunity to interview for the ${job.title} role today. I truly enjoyed learning more about ${job.company}'s vision and the challenges your team is solving. Our conversation furthered my excitement about this role...\n\nSincerely,\n[Your Name]`;
      }
      setGeneratedEmail(email);
    } catch {
      setGeneratedEmail("Error generating email. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyEmail = () => {
    navigator.clipboard.writeText(generatedEmail);
    // Could add a toast here
  };

  return (
    <div className="pt-24 pb-12 px-6 max-w-[1600px] mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Application Tracker</h1>
          <p className="text-zinc-400">Track your progress and land your dream job</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-2.5 bg-accent-blue text-white font-bold rounded-xl hover:bg-accent-blue/80 transition-all flex items-center gap-2 glow-blue"
        >
          <Plus size={20} /> Add Job
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 h-[calc(100vh-280px)] min-h-[600px]">
        {COLUMNS.map((col) => (
          <div key={col} className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  col === "Offer" ? "bg-accent-green" : 
                  col === "Rejected" ? "bg-red-500" : 
                  col === "Interview" ? "bg-accent-purple" : 
                  "bg-accent-blue"
                }`} />
                <h3 className="font-bold text-zinc-300">{col}</h3>
                <span className="text-xs font-medium text-zinc-600 bg-zinc-900 px-2 py-0.5 rounded-full">
                  {jobs.filter(j => j.status === col).length}
                </span>
              </div>
            </div>

            <div className="flex-1 bg-zinc-900/30 rounded-2xl border border-zinc-800/50 p-3 space-y-3 overflow-y-auto scrollbar-hide">
              <AnimatePresence mode="popLayout">
                {jobs.filter(j => j.status === col).map((job) => (
                  <motion.div
                    key={job.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="glass-card p-4 space-y-3 group hover:border-accent-blue/30"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm truncate">{job.title}</h4>
                        <p className="text-xs text-zinc-500 truncate">{job.company}</p>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => deleteJob(job.id)}
                          className="p-1.5 text-zinc-600 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {COLUMNS.filter(c => c !== col).map(c => (
                        <button
                          key={c}
                          onClick={() => moveJob(job.id, c)}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-500 hover:bg-zinc-700 hover:text-zinc-300 transition-colors"
                        >
                          {c}
                        </button>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-zinc-800/50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => generateEmail(job, "Cold")}
                          className="p-1.5 rounded-lg bg-zinc-800/50 text-zinc-400 hover:text-accent-blue hover:bg-accent-blue/10 transition-all"
                          title="Generate Email"
                        >
                          <Mail size={14} />
                        </button>
                      </div>
                      <a 
                        href={job.url || "#"} 
                        target="_blank" 
                        className="text-zinc-500 hover:text-white transition-colors"
                      >
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {jobs.filter(j => j.status === col).length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-zinc-700 py-12">
                  <Briefcase size={24} className="mb-2 opacity-20" />
                  <p className="text-xs font-medium opacity-50">Empty column</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Job Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg glass-panel p-8 space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Add New Job</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={addJob} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-400">Job Title</label>
                <input 
                  required
                  className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl focus:outline-none focus:border-accent-blue"
                  value={newJob.title}
                  onChange={e => setNewJob({...newJob, title: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-400">Company</label>
                <input 
                  required
                  className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl focus:outline-none focus:border-accent-blue"
                  value={newJob.company}
                  onChange={e => setNewJob({...newJob, company: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-400">Location</label>
                  <input 
                    className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl focus:outline-none focus:border-accent-blue"
                    value={newJob.location}
                    onChange={e => setNewJob({...newJob, location: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-400">Initial Status</label>
                  <select 
                    className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl focus:outline-none focus:border-accent-blue"
                    value={newJob.status}
                    onChange={e => setNewJob({...newJob, status: e.target.value as Job["status"]})}
                  >
                    {COLUMNS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-400">Job URL</label>
                <input 
                  className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl focus:outline-none focus:border-accent-blue"
                  value={newJob.url}
                  onChange={e => setNewJob({...newJob, url: e.target.value})}
                />
              </div>
              <button 
                type="submit"
                className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-accent-blue hover:text-white transition-all mt-4"
              >
                Track Application
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Email Modal */}
      {isEmailModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl glass-panel p-8 space-y-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">AI Email Generator</h2>
                <p className="text-sm text-zinc-400">Generating {emailType} email for {selectedJob?.company}</p>
              </div>
              <button onClick={() => setIsEmailModalOpen(false)} className="text-zinc-500 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="flex gap-2">
              {["Cold", "Follow-up", "Thank-you"].map(type => (
                <button
                  key={type}
                  onClick={() => generateEmail(selectedJob, type)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    emailType === type ? "bg-accent-blue text-white" : "bg-zinc-900 text-zinc-500 border border-zinc-800"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="relative min-h-[300px] bg-zinc-900/50 rounded-2xl border border-zinc-800 p-6">
              {isGenerating ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-zinc-500">
                  <Loader2 size={32} className="animate-spin text-accent-blue" />
                  <p className="animate-pulse">Crafting the perfect message...</p>
                </div>
              ) : (
                <pre className="whitespace-pre-wrap font-sans text-sm text-zinc-300 leading-relaxed">
                  {generatedEmail}
                </pre>
              )}
            </div>

            <div className="flex gap-4">
              <button 
                onClick={copyEmail}
                disabled={isGenerating}
                className="flex-1 py-3 bg-white text-black font-bold rounded-xl hover:bg-accent-blue hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <Check size={18} /> Copy to Clipboard
              </button>
              <button 
                onClick={() => generateEmail(selectedJob, emailType)}
                className="px-6 py-3 border border-zinc-800 rounded-xl font-medium hover:bg-zinc-900 transition-all"
              >
                Regenerate
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
