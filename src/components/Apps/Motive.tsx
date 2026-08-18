'use client';

import React, { useState } from 'react';
import { TabType } from './Motive/types';
import { PROJECTS, SKILL_GROUPS } from './Motive/data/motiveData';
import { MotiveHeader } from './Motive/components/MotiveHeader';
import { MotiveTabs } from './Motive/components/MotiveTabs';
import { CareerObjectiveTab } from './Motive/components/CareerObjectiveTab';
import { ProjectsTab } from './Motive/components/ProjectsTab';
import { EducationTab } from './Motive/components/EducationTab';
import { SkillsTab } from './Motive/components/SkillsTab';
import { ContactTab } from './Motive/components/ContactTab';
import { MotiveFooter } from './Motive/components/MotiveFooter';

export function MotiveApp() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  return (
    <div className="h-full flex flex-col font-mono text-emerald-300 bg-[#030303] overflow-y-auto p-3 sm:p-5 select-text">
      <MotiveHeader />

      <MotiveTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        projectCount={PROJECTS.length}
      />

      {activeTab === 'overview' && <CareerObjectiveTab />}
      {activeTab === 'projects' && <ProjectsTab projects={PROJECTS} />}
      {activeTab === 'education' && <EducationTab />}
      {activeTab === 'skills' && <SkillsTab skillGroups={SKILL_GROUPS} />}
      {activeTab === 'contact' && <ContactTab />}

      <MotiveFooter />
    </div>
  );
}

export default MotiveApp;
