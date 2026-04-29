export interface UserProfile {
  name: string;
  email: string;
  targetRole: string;
  location: string;
  skills: string[];
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  status: "Saved" | "Applied" | "Interview" | "Offer" | "Rejected";
  date: string;
  url?: string;
  description?: string;
  matchScore?: number;
  type?: string;
  salary?: string;
}

export interface ResumeHistoryItem {
  id: string;
  jdSnippet: string;
  timestamp: string;
  content: string;
}

export interface PrepQuestion {
  q: string;
  a: string;
}

export interface PrepData {
  aptitude: PrepQuestion[];
  technical: PrepQuestion[];
  hr: PrepQuestion[];
}
