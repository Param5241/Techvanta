import React, { useState } from 'react';
import { ChevronRight, Cloud, Code2, Cpu, Database, Globe, Layers, Network, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

type LayerId = 'frontend' | 'backend' | 'infrastructure';

const LAYERS: {
  id: LayerId;
  tab: string;
  title: string;
  subtitle: string;
  stack: string[];
  nodes: {
    label: string;
    detail: string;
    spec: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}[] = [
  {
    id: 'frontend',
    tab: 'Web & Mobile UI',
    title: 'Client Experience Layer',
    subtitle: 'Responsive interfaces engineered for clarity, speed, and accessibility.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Mobile Apps'],
    nodes: [
      {
        label: 'Corporate & Web Portals',
        detail: 'SEO-structured, responsive layouts',
        spec: 'Sub-second route transitions, semantic HTML5, and cross-viewport grid architecture.',
        icon: Globe,
      },
      {
        label: 'Interactive Dashboards',
        detail: 'Role-gated SaaS & client views',
        spec: 'Tabular data precision, stateful filtering, and strict RBAC UI boundaries.',
        icon: Layers,
      },
      {
        label: 'Design Systems',
        detail: 'Accessible UI/UX components',
        spec: 'WCAG AA contrast compliance, reusable tokens, and tactile micro-interactions.',
        icon: Cpu,
      },
    ],
  },
  {
    id: 'backend',
    tab: 'APIs & Automation',
    title: 'Application & Logic Layer',
    subtitle: 'Modular services, Python automation, and automated QA suites.',
    stack: ['Node.js', 'Python', 'Django', 'Pytest & Selenium'],
    nodes: [
      {
        label: 'Custom Software APIs',
        detail: 'Typed REST services & validation',
        spec: 'Parameterized relational persistence with Drizzle/PostgreSQL and strict schema checks.',
        icon: Code2,
      },
      {
        label: 'Python Automation',
        detail: 'Data pipelines & task workflows',
        spec: 'Automated reporting, scheduled ETL workers, and cross-system API connectors.',
        icon: Database,
      },
      {
        label: 'Automated QA Suites',
        detail: 'Browser, API & regression tests',
        spec: 'Selenium end-to-end flows, Pytest fixtures, and Postman contract suites.',
        icon: ShieldCheck,
      },
    ],
  },
  {
    id: 'infrastructure',
    tab: 'Cloud & Network',
    title: 'Cloud & NetOps Foundation',
    subtitle: 'Containerised deployments paired with enterprise network reliability.',
    stack: ['AWS', 'Azure', 'Docker', 'Cisco CLI & Wireshark'],
    nodes: [
      {
        label: 'Cloud Architecture',
        detail: 'AWS & Azure scalable workloads',
        spec: 'High-availability compute clusters, automated backups, and IAM least-privilege policies.',
        icon: Cloud,
      },
      {
        label: 'Container CI/CD',
        detail: 'Docker & Git release pipelines',
        spec: 'Reproducible builds, zero-downtime rollouts, and automated environment checks.',
        icon: Layers,
      },
      {
        label: 'Network Automation',
        detail: 'Cisco CLI & packet diagnostics',
        spec: 'Python Netmiko switch provisioning, VLAN segmentation, and Wireshark tracing.',
        icon: Network,
      },
    ],
  },
];

export function HeroSystemBlueprint() {
  const [activeLayer, setActiveLayer] = useState<LayerId>('frontend');
  const [selectedNodeIdx, setSelectedNodeIdx] = useState<number>(0);
  const current = LAYERS.find((l) => l.id === activeLayer) || LAYERS[0];

  return (
    <div className="relative w-full h-full min-h-[360px] rounded-2xl border border-white/15 bg-gradient-to-br from-[#071128] via-[#0B1736] to-[#131233] p-5 sm:p-6 flex flex-col justify-between overflow-hidden">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="hero-blueprint-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="rgba(148, 163, 184, 0.25)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-blueprint-grid)" />
      </svg>

      <div className="relative z-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-medium text-blue-400">Solution Architecture Blueprint</p>
            <AnimatePresence mode="wait">
              <motion.h2
                key={current.id}
                initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
                transition={{ duration: 0.2 }}
                className="text-base sm:text-lg font-bold text-white mt-0.5"
              >
                {current.title}
              </motion.h2>
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#040A17]/80 border border-white/10">
            {LAYERS.map((layer) => {
              const isSelected = activeLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => {
                    setActiveLayer(layer.id);
                    setSelectedNodeIdx(0);
                  }}
                  className={`relative px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="hero-layer-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-blue-600"
                    />
                  )}
                  <span className="relative z-10">{layer.tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{current.subtitle}</p>

        {/* Interactive Clickable Architecture Nodes */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 gap-2.5"
          >
            {current.nodes.map((node, idx) => {
              const Icon = node.icon;
              const expanded = selectedNodeIdx === idx;
              return (
                <motion.button
                  key={node.label}
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() => setSelectedNodeIdx(idx)}
                  className={`relative w-full text-left rounded-xl border px-4 py-3 transition-colors cursor-pointer ${
                    expanded
                      ? 'border-blue-400/70 bg-blue-600/15'
                      : 'border-white/10 bg-[#050C1D]/85 hover:border-white/25'
                  }`}
                >
                  {expanded && (
                    <motion.span
                      layoutId="hero-node-spotlight"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-blue-400/40"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-300 shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{node.label}</p>
                        <p className="text-xs text-slate-400 truncate">{node.detail}</p>
                      </div>
                    </div>
                    <motion.div
                      animate={{ rotate: expanded ? 90 : 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                      className="text-blue-400 shrink-0"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </motion.div>
                  </div>

                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.p
                        initial={{ opacity: 0, y: -4, filter: 'blur(3px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="relative z-10 mt-2.5 pt-2.5 border-t border-white/10 text-xs text-blue-100/90 leading-relaxed"
                      >
                        {node.spec}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative z-10 mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <span className="text-slate-400">Core Stack</span>
        <span className="font-mono text-blue-300">{current.stack.join(' · ')}</span>
      </div>
    </div>
  );
}
