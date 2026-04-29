"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, LayoutDashboard, FileText, CheckCircle, Settings } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  // Don't show navbar on the landing/login page
  if (pathname === "/") return null;

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Job Feed", href: "/feed", icon: Briefcase },
    { name: "Tracker", href: "/tracker", icon: CheckCircle },
    { name: "AI Resume", href: "/resume", icon: FileText },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex justify-center p-4">
      <div className="glass-panel px-6 py-3 flex items-center gap-8">
        <Link href="/dashboard" className="flex items-center gap-2 mr-4">
          <div className="w-8 h-8 rounded-lg bg-accent-blue flex items-center justify-center glow-blue">
            <Briefcase size={18} className="text-white" />
          </div>
          <span className="font-bold tracking-tight text-lg">KodNest <span className="text-accent-blue">Careers</span></span>
        </Link>
        
        <div className="flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-white ${
                pathname === item.href ? "text-white" : "text-zinc-400"
              }`}
            >
              <item.icon size={16} />
              {item.name}
            </Link>
          ))}
        </div>

        <div className="ml-4 pl-4 border-l border-zinc-800">
          <button className="text-zinc-400 hover:text-white transition-colors">
            <Settings size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
}
