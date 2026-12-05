import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRouter } from '../context/RouterContext';
import { useSite } from '../context/SiteContext';

export function TechnologiesPage() {
  const { site, loading } = useSite();
  const { navigate } = useRouter();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedTechId, setSelectedTechId] = useState<number | null>(null);

  const technologies = site?.technologies || [];

  const categories = useMemo(() => {
    const ordered: string[] = [];
    for (const item of technologies) {
      if (!ordered.includes(item.category)) {
        ordered.push(item.category);
      }
    }
    return ordered;
  }, [technologies]);

  const visibleCategories = useMemo(() => {
    if (activeCategory === 'All') return categories;
    return categories.filter((c) => c === activeCategory);
  }, [activeCategory, categories]);

  return (
    <div>
      <section className="bg-gradient-to-b from-[#040A17] to-[#081228] border-b border-white/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-semibold text-blue-400">Technology Stack</p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl">
            Proven Languages, Frameworks, QA & Infrastructure Tools
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Our stack spans application engineering, automated verification, enterprise Cisco
            networking, and AWS/Azure cloud operations.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 text-slate-900 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Interactive Category Filter Controls with Shared Spring Pill */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-200/70 rounded-xl w-fit">
            {(['All', ...categories] as string[]).map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`relative px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected ? 'text-slate-950' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="tech-category-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10">
                    {cat === 'All' ? 'All Categories' : cat}
                  </span>
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-48 rounded-xl border border-slate-200 bg-white animate-pulse p-6"
                />
              ))}
            </div>
          ) : visibleCategories.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
              No technologies listed in this category yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleCategories.map((category) => {
                const items = technologies.filter((t) => t.category === category);
                return (
                  <motion.div
                    layout
                    key={category}
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7 space-y-5"
                  >
                    <div className="flex items-baseline justify-between border-b border-slate-100 pb-3">
                      <h2 className="text-xl font-bold text-slate-950">{category}</h2>
                      <span className="text-xs font-mono text-slate-400 tabular-nums">
                        {items.length} {items.length === 1 ? 'tool' : 'tools'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {items.map((tech) => {
                        const expanded = selectedTechId === tech.id;
                        return (
                          <motion.button
                            key={tech.id}
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() =>
                              setSelectedTechId(expanded ? null : tech.id)
                            }
                            className={`w-full text-left rounded-lg border px-4 py-3 transition-colors cursor-pointer ${
                              expanded
                                ? 'border-blue-400 bg-blue-50/50'
                                : 'border-slate-100 bg-slate-50/60 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-4">
                              <div>
                                <h3 className="text-sm font-semibold text-slate-900">
                                  {tech.name}
                                </h3>
                                {tech.description && (
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    {tech.description}
                                  </p>
                                )}
                              </div>
                              <motion.div
                                animate={{ rotate: expanded ? 180 : 0 }}
                                transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                                className="text-slate-400 shrink-0"
                              >
                                <ChevronDown className="w-4 h-4" />
                              </motion.div>
                            </div>

                            <AnimatePresence initial={false}>
                              {expanded && (
                                <motion.div
                                  initial={{ opacity: 0, y: -4, filter: 'blur(3px)' }}
                                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                  exit={{ opacity: 0, y: -4 }}
                                  transition={{ duration: 0.2 }}
                                  className="mt-2.5 pt-2.5 border-t border-blue-200/60 flex items-center justify-between text-xs text-blue-700 font-medium"
                                >
                                  <span>Production-ready {category} practice</span>
                                  <span
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(
                                        `/contact?subject=${encodeURIComponent(`Project Inquiry: ${tech.name}`)}`
                                      );
                                    }}
                                    className="underline hover:text-blue-900"
                                  >
                                    Request {tech.name} Team
                                  </span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-950">
                Have a Specific Architecture or Stack Requirement?
              </h2>
              <p className="text-sm text-slate-600">
                Our engineers evaluate and integrate modern toolchains tailored to your system
                constraints.
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Discuss Your Stack
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </section>
    </div>
  );
}
