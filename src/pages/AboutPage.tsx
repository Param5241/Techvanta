import React, { useState } from 'react';
import { ArrowRight, Compass, Cpu, Eye, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { AboutStudioBlueprint } from '../components/designs/AboutStudioBlueprint';
import { ResilientImage } from '../components/ResilientImage';
import { useRouter } from '../context/RouterContext';
import { useSite } from '../context/SiteContext';

export function AboutPage() {
  const { site } = useSite();
  const { navigate } = useRouter();
  const about = site?.content?.about;
  const settings = site?.settings;
  const [selectedPillar, setSelectedPillar] = useState<number>(0);

  const extra = (about?.extraData || {}) as {
    mission?: string;
    vision?: string;
    approach?: string;
    commitment?: string;
  };

  const customAboutImg = about?.imageUrl?.trim() || '';

  const pillars = [
    {
      title: 'Our Mission',
      body:
        extra.mission ||
        'To deliver dependable, cleanly engineered software, automation, and cloud infrastructure that gives businesses measurable operational clarity and speed.',
      icon: Compass,
      accent: 'text-blue-700 bg-blue-50 border-blue-100',
    },
    {
      title: 'Our Vision',
      body:
        extra.vision ||
        'To be a trusted global engineering partner originating from Gujarat—recognised for technical rigour, transparent execution, and long-term system reliability.',
      icon: Eye,
      accent: 'text-indigo-700 bg-indigo-50 border-indigo-100',
    },
    {
      title: 'Our Approach to Technology & Innovation',
      body:
        extra.approach ||
        'We start with architecture and failure-mode analysis before writing production code. Every release is backed by automated testing, versioned infrastructure, and clear documentation.',
      icon: Cpu,
      accent: 'text-blue-700 bg-blue-50 border-blue-100',
    },
    {
      title: 'Commitment to Reliable Digital Solutions',
      body:
        extra.commitment ||
        'We treat client systems as long-lived assets: secure by default, clean to maintain, free of unnecessary complexity, and supported post-launch.',
      icon: ShieldCheck,
      accent: 'text-blue-700 bg-blue-50 border-blue-100',
    },
  ];

  return (
    <div>
      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#040A17] to-[#081228] border-b border-white/10 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-sm font-semibold text-blue-400">
                {about?.subtitle || 'About Techvanta Solutions'}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                {about?.title || 'Engineering Reliable Digital Foundations From Ahmedabad'}
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
                {about?.body ||
                  'Founded in Ahmedabad, Gujarat, Techvanta Solutions is a technology services company focused on solving complex business and infrastructure problems with clean, durable engineering.'}
              </p>
              <div className="pt-2 text-sm text-slate-400">
                <span>{settings?.companyName || 'Techvanta Solutions'}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>Ahmedabad, Gujarat, India</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>{settings?.tagline || 'Innovate. Develop. Transform.'}</span>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              {customAboutImg ? (
                <div className="w-full h-full min-h-[280px] rounded-2xl overflow-hidden border border-white/15 bg-[#091326]">
                  <ResilientImage
                    src={customAboutImg}
                    alt="Techvanta Solutions engineering office in Ahmedabad"
                    className="w-full h-full object-cover"
                    fallbackTitle="Techvanta Engineering Studio · Ahmedabad"
                  />
                </div>
              ) : (
                <AboutStudioBlueprint />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Mission, Vision, Approach & Commitment Cards */}
      <section className="bg-slate-50 text-slate-900 py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isSelected = selectedPillar === idx;
              return (
                <motion.button
                  key={pillar.title}
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.975 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  onClick={() => setSelectedPillar(idx)}
                  className={`relative text-left rounded-xl border p-8 space-y-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 bg-white shadow-md shadow-blue-950/5'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="about-pillar-ring"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-blue-500/25"
                    />
                  )}
                  <div
                    className={`relative z-10 w-10 h-10 rounded-lg border flex items-center justify-center ${pillar.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="relative z-10 text-2xl font-bold text-slate-950">
                    {pillar.title}
                  </h2>
                  <p className="relative z-10 text-base text-slate-600 leading-relaxed">
                    {pillar.body}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#060D1F] py-16 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold text-white">
              Partner With Our Ahmedabad Engineering Team
            </h2>
            <p className="text-sm text-slate-300">
              Schedule a technical discovery discussion for your next software or infrastructure
              initiative.
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            onClick={() => navigate(about?.ctaLink || '/contact')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {about?.ctaLabel || 'Speak With Our Team'}
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </section>
    </div>
  );
}
