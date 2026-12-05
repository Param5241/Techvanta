import React from 'react';
import { Compass, Layers, MapPin, ShieldCheck, Terminal } from 'lucide-react';

const LIFECYCLE = [
  {
    step: '01',
    name: 'Architecture & Discovery',
    detail: 'Data modelling, security boundaries, and clear scope definition.',
    icon: Compass,
  },
  {
    step: '02',
    name: 'Full-Stack Engineering',
    detail: 'Modular React, Node.js, Python, and Django implementation.',
    icon: Terminal,
  },
  {
    step: '03',
    name: 'Automated Verification',
    detail: 'Pytest, Selenium, and Postman checks before every release.',
    icon: ShieldCheck,
  },
  {
    step: '04',
    name: 'Cloud & Network Operations',
    detail: 'AWS, Azure, Docker, and Cisco infrastructure reliability.',
    icon: Layers,
  },
];

export function AboutStudioBlueprint() {
  return (
    <div className="relative w-full h-full min-h-[320px] rounded-2xl border border-white/15 bg-gradient-to-br from-[#071128] via-[#0B1736] to-[#151236] p-6 sm:p-7 flex flex-col justify-between overflow-hidden">
      {/* Geometric Brand Orbit SVG */}
      <svg
        aria-hidden="true"
        viewBox="0 0 300 300"
        className="pointer-events-none absolute -bottom-16 -right-16 w-72 h-72 opacity-20"
      >
        <circle cx="150" cy="150" r="120" fill="none" stroke="#3B82F6" strokeWidth="1" />
        <circle
          cx="150"
          cy="150"
          r="85"
          fill="none"
          stroke="#6366F1"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
        <circle cx="150" cy="150" r="48" fill="none" stroke="#38BDF8" strokeWidth="1.25" />
      </svg>

      <div className="relative z-10 space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div>
            <p className="text-xs font-medium text-blue-400">Engineering Delivery Model</p>
            <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
              How Techvanta Builds Digital Systems
            </h2>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-blue-400" />
            <span>Ahmedabad</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {LIFECYCLE.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-xl border border-white/10 bg-[#050B1A]/85 p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-300">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-mono text-blue-400/80 tabular-nums">
                    {item.step}
                  </span>
                </div>
                <p className="text-sm font-semibold text-white">{item.name}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>Innovate. Develop. Transform.</span>
        <span className="font-mono text-slate-300">Gujarat · India</span>
      </div>
    </div>
  );
}
