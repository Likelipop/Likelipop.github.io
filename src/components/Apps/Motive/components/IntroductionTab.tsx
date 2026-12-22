import React from 'react';

export function IntroductionTab() {
  return (
    <div className="space-y-4 text-xs sm:text-sm">
      <div className="border border-terminal-green/40 p-4 bg-black/60 relative">
        <div className="absolute -top-2.5 left-4 bg-[#030303] px-2 text-terminal-amber text-xs font-bold">
          [ INTRODUCTION ]
        </div>
        <div className="mt-2 mb-4 pb-3 border-b border-terminal-green/20">
          <span className="text-terminal-amber font-bold">CAREER DIRECTION:</span>{' '}
          <span className="text-terminal-green font-extrabold">Machine Learning Engineer</span>
        </div>

        <div className="space-y-3 leading-relaxed text-gray-100">
          <p>
            I'm Dat — a Data Science & Computational Mathematics student at VNU-HCM, and an
            aspiring <span className="text-terminal-amber font-bold">Machine Learning Engineer</span>.
            My journey started in competitive programming, where I learned to visualize how
            algorithms actually work and to approach problems from many different angles.
          </p>
          <p>
            At university, that curiosity grew into mathematics and then Machine Learning —
            the point where mathematical models learn from data and uncover hidden patterns.
            I explored classical ML, went deeper into deep learning, and became fascinated by
            LLMs and AI agents. But ML remains my core interest: a balance of mathematical
            thinking, engineering discipline, and the creativity to turn ideas into working
            systems.
          </p>
          <p>
            Now I'm shifting focus from understanding how these technologies work to making
            them work reliably in the real world — building data pipelines, tracking model
            performance, and caring about the actual value a solution brings to its users.
            I keep learning, and I keep building.
          </p>
          <p>
            If you're building ML systems that matter, I'd love to hear from you.
          </p>
        </div>

        <div className="mt-5 pt-3 border-t border-terminal-green/20 text-right">
          <div className="text-terminal-amber font-extrabold text-sm">Tran Tien Dat</div>
          <div className="text-gray-400 text-xs">Ho Chi Minh City, Vietnam</div>
        </div>
      </div>
    </div>
  );
}
