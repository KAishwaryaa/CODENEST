"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  MapPin, 
  Briefcase, 
  Zap, 
  Plus, 
  Check,
  Loader2,
  ExternalLink
} from "lucide-react";
import axios from "axios";

const FALLBACK_JOBS = [
  {
    id: "fb-1",
    title: "Senior Frontend Engineer",
    company: "TechFlow Systems",
    location: "Remote",
    salary: "$140k - $180k",
    type: "Full-time",
    description: "Looking for a React expert to lead our dashboard team.",
    matchScore: 92,
    url: "#"
  },
  {
    id: "fb-2",
    title: "Product Designer",
    company: "CreativeCloud",
    location: "New York, NY",
    salary: "$120k - $160k",
    type: "Contract",
    description: "Design-centric role focusing on user experience and glassmorphism.",
    matchScore: 85,
    url: "#"
  },
  {
    id: "fb-3",
    title: "Fullstack Developer",
    company: "StartupGen",
    location: "San Francisco, CA",
    salary: "$130k - $170k",
    type: "Full-time",
    description: "Next.js and Supabase stack. Build the future of AI recruitment.",
    matchScore: 78,
    url: "#"
  }
];

import { UserProfile, Job } from "@/types";

interface JSearchJob {
  job_id: string;
  job_title: string;
  employer_name: string;
  job_city?: string;
  job_state?: string;
  job_country?: string;
  job_max_salary?: number;
  job_employment_type: string;
  job_description: string;
  job_apply_link: string;
}

export default function JobFeed() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [trackedIds, setTrackedIds] = useState<string[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedProfile = localStorage.getItem("user_profile");
    const storedJobs: Job[] = JSON.parse(localStorage.getItem("my_jobs") || "[]");
    
    queueMicrotask(() => {
      if (storedProfile) {
        const p: UserProfile = JSON.parse(storedProfile);
        setProfile(p);
        setQuery(p.targetRole || "Software Engineer");
      }
      setTrackedIds(storedJobs.map((j) => `${j.company}|${j.title}`));
    });
  }, []);

  const calculateMatchScore = (job: JSearchJob, userProfile: UserProfile | null) => {
    // Simulated match score logic
    const base = Math.floor(Math.random() * 40) + 60; // 60-100
    return Math.min(base + (job.job_title.toLowerCase().includes(userProfile?.targetRole?.toLowerCase() || "") ? 10 : 0), 100);
  };

  const fetchJobs = async () => {
    setLoading(true);
    setProgress(0);
    
    // Simulate loading progress
    const interval = setInterval(() => {
      setProgress(prev => (prev < 90 ? prev + 10 : prev));
    }, 200);

    try {
      const apiKey = process.env.NEXT_PUBLIC_X_RAPIDAPI_KEY;
      if (!apiKey || apiKey === "your_rapidapi_jsearch_key_here") throw new Error("API Key missing");

      const response = await axios.get("https://jsearch.p.rapidapi.com/search", {
        params: {
          query: `${query} in ${profile?.location || "United States"}`,
          page: "1",
          num_pages: "1"
        },
        headers: {
          "X-RapidAPI-Key": apiKey,
          "X-RapidAPI-Host": "jsearch.p.rapidapi.com"
        }
      });

      const formattedJobs: Job[] = response.data.data.map((job: JSearchJob) => ({
        id: job.job_id,
        title: job.job_title,
        company: job.employer_name,
        location: job.job_city ? `${job.job_city}, ${job.job_state}` : job.job_country,
        status: "Saved",
        date: new Date().toISOString(),
        salary: job.job_max_salary ? `$${job.job_max_salary/1000}k` : "Competitive",
        type: job.job_employment_type,
        description: job.job_description,
        matchScore: calculateMatchScore(job, profile),
        url: job.job_apply_link
      }));

      setJobs(formattedJobs);
    } catch (error) {
      console.error("Error fetching jobs, using fallback:", error);
      setJobs(FALLBACK_JOBS as unknown as Job[]);
    } finally {
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setLoading(false);
        setProgress(0);
      }, 500);
    }
  };

  const handleTrack = useCallback((job: Job) => {
    const signature = `${job.company}|${job.title}`;
    if (trackedIds.includes(signature)) return;

    const storedJobs: Job[] = JSON.parse(localStorage.getItem("my_jobs") || "[]");
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    const newJob: Job = {
      ...job,
      id,
      status: "Saved",
      date: new Date().toISOString()
    };

    const updatedJobs = [newJob, ...storedJobs];
    localStorage.setItem("my_jobs", JSON.stringify(updatedJobs));
    setTrackedIds(prev => [...prev, signature]);
    window.dispatchEvent(new Event("storage"));
  }, [trackedIds]);

  return (
    <div className="pt-24 pb-12 px-6 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Job Ingestion</h1>
          <p className="text-zinc-400">Discover and track the best roles for you</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search roles..."
              className="pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl focus:outline-none focus:border-accent-pink transition-all w-64"
            />
          </div>
          <button 
            onClick={fetchJobs}
            disabled={loading}
            className="px-6 py-2 bg-accent-pink text-white font-semibold rounded-xl hover:bg-accent-pink/80 transition-all flex items-center gap-2 glow-pink"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
            Fetch Jobs
          </button>
        </div>
      </div>

      {loading && (
        <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-accent-pink"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence mode="popLayout">
          {jobs.length > 0 ? jobs.map((job, i) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 flex flex-col md:flex-row gap-6 hover:border-accent-pink/30 transition-colors group"
            >
              <div className="flex-1 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold group-hover:text-accent-pink transition-colors">{job.title}</h3>
                    <p className="text-zinc-400 font-medium">{job.company}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="relative w-12 h-12 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          stroke="currentColor"
                          strokeWidth="3"
                          fill="transparent"
                          className="text-zinc-800"
                        />
                        <motion.circle
                          cx="24"
                          cy="24"
                          r="20"
                          stroke="currentColor"
                          strokeWidth="3"
                          fill="transparent"
                          strokeDasharray="125.6"
                          initial={{ strokeDashoffset: 125.6 }}
                          animate={{ strokeDashoffset: 125.6 * (1 - (job.matchScore ?? 0) / 100) }}
                          className="text-accent-pink"
                        />
                      </svg>
                      <span className="absolute text-[10px] font-bold">{job.matchScore ?? 0}%</span>
                    </div>
                    <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Match</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-zinc-500">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} /> {job.location}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Briefcase size={14} /> {job.type}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap size={14} className="text-accent-pink" /> {job.salary}
                  </div>
                </div>

                <p className="text-zinc-400 text-sm line-clamp-2">
                  {job.description}
                </p>
              </div>

              <div className="flex md:flex-col justify-end gap-2 md:w-32">
                <a 
                  href={job.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 py-2 border border-zinc-800 rounded-xl text-sm font-medium hover:bg-zinc-900 transition-colors"
                >
                  Apply <ExternalLink size={14} />
                </a>
                <button
                  onClick={() => handleTrack(job)}
                  disabled={trackedIds.includes(`${job.company}|${job.title}`)}
                  className={`flex-1 md:flex-none flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-bold transition-all ${
                    trackedIds.includes(`${job.company}|${job.title}`)
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                    : "bg-white text-black hover:bg-accent-pink hover:text-white"
                  }`}
                >
                  {trackedIds.includes(`${job.company}|${job.title}`) ? (
                    <>Tracked <Check size={14} /></>
                  ) : (
                    <>Track <Plus size={14} /></>
                  )}
                </button>
              </div>
            </motion.div>
          )) : !loading && (
            <div className="py-20 flex flex-col items-center justify-center text-zinc-600 gap-4 border-2 border-dashed border-zinc-800 rounded-3xl">
              <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center">
                <Search size={32} />
              </div>
              <div className="text-center">
                <p className="text-lg font-medium">No jobs found</p>
                <p className="text-sm">Try searching for a different role or location</p>
              </div>
              <button 
                onClick={fetchJobs}
                className="mt-2 text-accent-pink font-semibold hover:underline"
              >
                Fetch initial listings
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
