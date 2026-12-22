'use client';

import React from 'react';
import { MotiveHeader } from './Motive/components/MotiveHeader';
import { IntroductionTab } from './Motive/components/IntroductionTab';
import { MotiveFooter } from './Motive/components/MotiveFooter';

export function MotiveApp() {
  return (
    <div className="h-full flex flex-col font-mono text-emerald-300 bg-[#030303] overflow-y-auto p-3 sm:p-5 select-text">
      <MotiveHeader />

      <IntroductionTab />

      <MotiveFooter />
    </div>
  );
}

export default MotiveApp;
