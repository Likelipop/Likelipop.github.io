export interface Project {
  title: string;
  tagline: string;
  category: string;
  status: string;
  description: string;
  stack: string[];
  liveUrl?: string;
  githubUrl?: string;
  bulletPoints: string[];
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export type TabType = 'overview' | 'projects' | 'education' | 'skills' | 'contact';
export type ProjectFilterType = 'all' | 'ai' | 'data';
