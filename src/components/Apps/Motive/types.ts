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

export type ProjectFilterType = 'all' | 'ai' | 'data';
