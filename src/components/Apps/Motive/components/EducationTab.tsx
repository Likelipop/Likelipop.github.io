import React from 'react';
import { GraduationCap } from 'lucide-react';

export function EducationTab() {
  return (
    <div className="space-y-4 text-xs">
      <div className="border border-terminal-green/40 p-4 bg-black/60">
        <div className="text-terminal-amber font-bold mb-3 text-sm flex items-center gap-1.5">
          <GraduationCap className="w-4 h-4 text-terminal-green" />
          [ EDUCATION ]
        </div>

        <div className="space-y-4">
          <div className="border-l-2 border-terminal-green pl-3 space-y-1">
            <div className="flex flex-wrap justify-between items-center text-xs">
              <span className="text-terminal-green font-bold text-sm">University of Science, VNU-HCM</span>
              <span className="text-terminal-amber font-bold">2022 – Present</span>
            </div>
            <div className="text-gray-200">Bachelor of Data Science and Computational Mathematics</div>
            <div className="text-emerald-400 font-bold">GPA: 3.51 / 4.0</div>
            <div className="text-gray-300 text-[11px] pt-1">
              <span className="text-terminal-amber">Relevant Coursework:</span> Natural Language Processing, Statistical Analysis, Machine Learning, Pattern Recognition
            </div>
          </div>

          <div className="border-l-2 border-terminal-dimGreen/60 pl-3 space-y-1 pt-2">
            <div className="flex flex-wrap justify-between items-center text-xs">
              <span className="text-gray-200 font-bold">Ben Tre High School for the Gifted</span>
              <span className="text-gray-400">2019 – 2022</span>
            </div>
            <div className="text-gray-300 text-[11px]">Specialized Program in Informatics</div>
          </div>
        </div>
      </div>
    </div>
  );
}
