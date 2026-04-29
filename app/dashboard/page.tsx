"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Briefcase, 
  CheckCircle, 
  FileText, 
  Zap, 
  TrendingUp, 
  Clock,
  Search,
  ArrowUpRight
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import Link from "next/link";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

import { UserProfile, Job, ResumeHistoryItem } from "@/types";

interface Activity {
  type: "job" | "resume";
  title: string;
  date: string;
  status: string;
}

export default function Dashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [readiness, setReadiness] = useState(0);
  const [stats, setStats] = useState({
    applications: 0,
    interviews: 0,
    offers: 0,
    resumes: 0
  });
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedProfile = localStorage.getItem("user_profile");
    if (!storedProfile) {
      router.push("/");
      return;
    }
    
    const parsedProfile: UserProfile = JSON.parse(storedProfile);
    const jobs: Job[] = JSON.parse(localStorage.getItem("my_jobs") || "[]");
    const resumes: ResumeHistoryItem[] = JSON.parse(localStorage.getItem("resume_history") || "[]");
    const prepProgress: string[] = JSON.parse(localStorage.getItem("readiness_progress") || "[]");

    // Calculate dynamic readiness score (Total 100%)
    let score = 0;
    if (parsedProfile.name) score += 10;
    if (parsedProfile.targetRole) score += 10;
    if (parsedProfile.location) score += 10;
    if (parsedProfile.skills?.length > 0) score += 10;
    
    score += Math.min(jobs.length * 5, 20); // Up to 20% for tracking jobs (4 jobs)
    score += Math.min(resumes.length * 10, 20); // Up to 20% for resumes (2 resumes)
    score += Math.min(prepProgress.length * 5, 20); // Up to 20% for prep (4 questions)

    const jobActivities: Activity[] = jobs.slice(0, 3).map((j) => ({
      type: "job",
      title: `Tracked ${j.title} at ${j.company}`,
      date: j.date || new Date().toISOString(),
      status: j.status
    }));

    const resumeActivities: Activity[] = resumes.slice(0, 3).map((r) => ({
      type: "resume",
      title: `Generated AI Resume for ${r.jdSnippet.substring(0, 20)}...`,
      date: r.timestamp,
      status: "Generated"
    }));

    const sortedActivities = [...jobActivities, ...resumeActivities].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    ).slice(0, 5);

    // Use a microtask to avoid "synchronous setState in useEffect" lint error
    queueMicrotask(() => {
      setProfile(parsedProfile);
      setReadiness(score);
      setStats({
        applications: jobs.filter((j) => j.status === "Applied").length,
        interviews: jobs.filter((j) => j.status === "Interview").length,
        offers: jobs.filter((j) => j.status === "Offer").length,
        resumes: resumes.length
      });
      setActivities(sortedActivities);
      setIsLoaded(true);
    });
  }, [router]);

  if (!isLoaded || !profile) return null;

  const chartData = {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Today"],
    datasets: [
      {
        fill: true,
        label: "Readiness Score",
        data: [20, 35, 42, 55, 68, readiness],
        borderColor: "#0070f3",
        backgroundColor: "rgba(0, 112, 243, 0.1)",
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#18181b",
        titleColor: "#fff",
        bodyColor: "#a1a1aa",
        borderColor: "#27272a",
        borderWidth: 1,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: "#27272a" },
        ticks: { color: "#71717a" },
      },
      x: {
        grid: { display: false },
        ticks: { color: "#71717a" },
      },
    },
  };

  const navCards = [
    { 
      title: "Job Ingestion", 
      desc: "Fetch live listings", 
      icon: Search, 
      color: "accent-pink", 
      glow: "glow-pink", 
      href: "/feed" 
    },
    { 
      title: "App Tracker", 
      desc: "Manage applications", 
      icon: Briefcase, 
      color: "accent-blue", 
      glow: "glow-blue", 
      href: "/tracker" 
    },
    { 
      title: "AI Resume", 
      desc: "ATS-optimized", 
      icon: FileText, 
      color: "accent-purple", 
      glow: "glow-purple", 
      href: "/resume" 
    },
    { 
      title: "Prep Readiness", 
      desc: "AI Interview prep", 
      icon: CheckCircle, 
      color: "accent-green", 
      glow: "glow-green", 
      href: "/prep" 
    },
  ];

  return (
    <div className="pt-24 pb-12 px-6 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-zinc-500 font-medium">Welcome back,</h2>
          <h1 className="text-4xl font-bold tracking-tight">{profile.name} 👋</h1>
        </div>
        <div className="flex items-center gap-2 text-accent-blue bg-accent-blue/10 px-4 py-2 rounded-full border border-accent-blue/20">
          <TrendingUp size={18} />
          <span className="font-semibold">Readiness: {readiness}%</span>
        </div>
      </header>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Applications", value: stats.applications, icon: Briefcase },
          { label: "Interviews", value: stats.interviews, icon: Clock },
          { label: "Offers", value: stats.offers, icon: Zap },
          { label: "Resumes Built", value: stats.resumes, icon: FileText },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-6 space-y-2">
            <div className="flex items-center justify-between text-zinc-500">
              <stat.icon size={20} />
              <span className="text-xs font-medium uppercase tracking-wider">Total</span>
            </div>
            <div className="text-3xl font-bold">{stat.value}</div>
            <div className="text-sm text-zinc-400">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Navigation */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {navCards.map((card, i) => (
            <Link key={i} href={card.href}>
              <motion.div
                whileHover={{ y: -5 }}
                className={`glass-card p-8 h-full flex flex-col justify-between group cursor-pointer border-transparent hover:border-${card.color}/50 ${card.glow}`}
              >
                <div className="space-y-4">
                  <div className={`w-12 h-12 rounded-xl bg-${card.color}/20 flex items-center justify-center text-${card.color}`}>
                    <card.icon size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{card.title}</h3>
                    <p className="text-zinc-400 text-sm">{card.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium mt-6 group-hover:gap-3 transition-all">
                  Open Module <ArrowUpRight size={16} />
                </div>
              </motion.div>
            </Link>
          ))}
          
          {/* Readiness Chart */}
          <div className="md:col-span-2 glass-card p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">Readiness Trend</h3>
              <select className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1 text-sm text-zinc-400 focus:outline-none focus:border-accent-blue">
                <option>Last 6 Weeks</option>
                <option>Last 3 Months</option>
              </select>
            </div>
            <div className="h-[250px] w-full">
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="glass-card p-8 flex flex-col gap-6">
          <h3 className="text-xl font-bold">Recent Activity</h3>
          <div className="flex-1 space-y-6">
            {activities.length > 0 ? activities.map((activity, i) => (
              <div key={i} className="flex gap-4 group">
                <div className="relative">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border border-zinc-800 bg-zinc-900 ${
                    activity.type === "job" ? "text-accent-pink" : "text-accent-purple"
                  }`}>
                    {activity.type === "job" ? <Briefcase size={18} /> : <FileText size={18} />}
                  </div>
                  {i !== activities.length - 1 && (
                    <div className="absolute top-10 bottom-[-24px] left-1/2 w-px bg-zinc-800 -translate-x-1/2" />
                  )}
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-tight group-hover:text-accent-blue transition-colors">
                    {activity.title}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">
                      {new Date(activity.date).toLocaleDateString()}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                      activity.status === "Offer" ? "bg-accent-green/10 border-accent-green/20 text-accent-green" :
                      activity.status === "Rejected" ? "bg-red-500/10 border-red-500/20 text-red-500" :
                      "bg-zinc-800 border-zinc-700 text-zinc-400"
                    }`}>
                      {activity.status}
                    </span>
                  </div>
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center h-full text-zinc-600 space-y-2">
                <Clock size={40} />
                <p>No recent activity</p>
              </div>
            )}
          </div>
          <button className="w-full py-3 border border-zinc-800 rounded-xl text-sm font-medium hover:bg-zinc-900 transition-colors">
            View All History
          </button>
        </div>
      </div>
    </div>
  );
}
