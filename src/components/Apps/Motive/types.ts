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

export type SkillTier = 'proficient' | 'competent' | 'foundational' | 'certification';

export interface SkillItem {
  name: string;
  tier: SkillTier;
  note?: string;
}

export interface SkillGroup {
  title: string;
  items: (string | SkillItem)[];
}

export type TabType = 'overview' | 'projects' | 'education' | 'skills' | 'contact';
export type ProjectFilterType = 'all' | 'ai' | 'data';
