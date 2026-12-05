import React, { useState } from 'react';
import { CloudCog, Code2, Network, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

const STAGES = [
  {
    step: '01',
    title: 'Software & Web Engineering',
    tools: 'React · Node.js · Python · Django · PostgreSQL',
    summary:
      'Cleanly structured web applications, responsive corporate websites, and custom enterprise backends built with typed APIs.',
    icon: Code2,
  },
  {
    step: '02',
    title: 'Quality Assurance & Testing',
    tools: 'Selenium · Pytest · Postman',
    summary:
      'Automated browser journeys, API contract suites, and regression checks integrated directly into release workflows.',
    icon: ShieldCheck,
  },
  {
    step: '03',
    title: 'Networking & NetOps Automation',
    tools: 'Cisco CLI · Wireshark · Python Automation',
    summary:
      'Repeatable switch and router configuration, VLAN architecture, and packet-level diagnostics for reliable connectivity.',
    icon: Network,
  },
  {
    step: '04',
    title: 'Cloud Computing & DevOps',
    tools: 'AWS · Azure · Docker · Git',
    summary:
      'Containerised workloads, automated deployment pipelines, backups, and security hardening across cloud environments.',
    icon: CloudCog,
  },
];

export function TechStackTopology() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const active = STAGES[selectedIndex];

  return (
    <div className="relative w-full h-full min-h-[340px] rounded-2xl border border-white/15 bg-gradient-to-br from-[#071128] via-[#0A1632] to-[#161238] p-6 sm:p-7 flex flex-col justify-between overflow-hidden">
      <svg
        aria-hidden="true"
        viewBox="0 0 400 220"
        className="pointer-events-none absolute -right-12 -top-10 w-80 h-44 opacity-25"
      >
        <ellipse
          cx="220"
          cy="110"
          rx="165"
          ry="58"
          transform="rotate(-18 220 110)"
          fill="none"
          stroke="url(#techvanta-arc)"
          strokeWidth="2"
        />
        <defs>
          <linearGradient id="techvanta-arc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="60%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative z-10 space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div>
            <p className="text-xs font-medium text-blue-400">Engineering Delivery Matrix</p>
            <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
              End-to-End Technology Pipeline
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            Stage {active.step} / 04
          </span>
        </div>

        {/* 4-Stage Interactive Matrix with Shared Spring Glow */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = idx === selectedIndex;
            return (
              <motion.button
                key={stage.step}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                onClick={() => setSelectedIndex(idx)}
                className={`relative text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-blue-400/80 bg-blue-600/20'
                    : 'border-white/10 bg-[#050B1A]/80 hover:border-white/25'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="tech-stage-glow"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-blue-400/50 bg-gradient-to-br from-blue-500/10 to-indigo-500/10"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between mb-2">
                  <motion.div
                    animate={isSelected ? { scale: 1.08, rotate: 0 } : { scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                    className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-300"
                  >
                    <Icon className="w-4 h-4" />
                  </motion.div>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {stage.step}
                  </span>
                </div>
                <p className="relative z-10 text-sm font-semibold text-white">{stage.title}</p>
                <p className="relative z-10 text-xs text-slate-400 mt-1 line-clamp-1">
                  {stage.tools}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.step}
          initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mt-5 rounded-xl border border-white/10 bg-[#040A17]/90 p-4 space-y-1.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-blue-300">{active.title}</span>
            <span className="text-xs font-mono text-slate-400">{active.tools}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{active.summary}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
