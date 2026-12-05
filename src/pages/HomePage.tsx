import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { HeroSystemBlueprint } from '../components/designs/HeroSystemBlueprint';
import { TechStackTopology } from '../components/designs/TechStackTopology';
import { ResilientImage } from '../components/ResilientImage';
import { ServiceDetailModal } from '../components/ServiceDetailModal';
import { useRouter } from '../context/RouterContext';
import { useSite } from '../context/SiteContext';
import { getServiceIcon } from '../lib/icons';
import type { HeroHighlight, ServiceItem, WhyUsReason } from '../types/site';

export function HomePage() {
  const { site, loading } = useSite();
  const { navigate } = useRouter();
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [activeReasonIdx, setActiveReasonIdx] = useState<number>(0);

  const hero = site?.content?.hero;
  const whyUs = site?.content?.why_us;
  const techShowcase = site?.content?.tech_showcase;
  const services = site?.services || [];
  const technologies = site?.technologies || [];

  const highlights: HeroHighlight[] = Array.isArray(hero?.extraData?.highlights)
    ? (hero.extraData.highlights as HeroHighlight[])
    : [
        { label: 'Core Engineering', value: 'Full-Stack & Python' },
        { label: 'Quality Discipline', value: 'Automated QA Pipelines' },
        { label: 'Cloud & Network', value: 'AWS, Azure & Cisco' },
        { label: 'Headquarters', value: 'Ahmedabad, India' },
      ];

  const reasons: WhyUsReason[] = Array.isArray(whyUs?.extraData?.reasons)
    ? (whyUs.extraData.reasons as WhyUsReason[])
    : [];

  const groupedCategories = Array.from(new Set(technologies.map((t) => t.category)));

  const customHeroImg = hero?.imageUrl?.trim() || '';
  const customTechImg = techShowcase?.imageUrl?.trim() || '';

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#040A17] via-[#071128] to-[#0B122A] border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 w-[640px] h-[640px] rounded-full bg-gradient-to-br from-blue-600/20 via-indigo-600/15 to-purple-700/15 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-blue-400">
                {hero?.subtitle || 'IT Services & Software Engineering · Ahmedabad, Gujarat, India'}
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white leading-[1.1]">
                {hero?.title || 'Innovating Technology. Building Digital Solutions.'}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                {hero?.body ||
                  'Techvanta Solutions designs, builds, and automates resilient software, cloud infrastructure, and enterprise networks for ambitious organisations.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                  onClick={() => navigate(hero?.ctaLink || '/contact')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {hero?.ctaLabel || 'Contact Us'}
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                  onClick={() => navigate('/services')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Services
                </motion.button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              {customHeroImg ? (
                <div className="w-full rounded-2xl overflow-hidden border border-white/15 bg-[#091326] min-h-[280px] lg:min-h-[380px]">
                  <ResilientImage
                    src={customHeroImg}
                    alt="Techvanta Solutions enterprise cloud and software architecture"
                    className="w-full h-full object-cover"
                    fallbackTitle="Enterprise Architecture & Cloud Topology"
                  />
                </div>
              ) : (
                <HeroSystemBlueprint />
              )}
            </div>
          </div>

          {/* 4-column Strip below Hero Split */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {highlights.slice(0, 4).map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-white/10 bg-[#091326]/90 px-5 py-4"
              >
                <p className="text-xs text-slate-400">{item.label}</p>
                <p className="mt-1 text-sm font-semibold text-white">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Highlighted Services Section */}
      <section className="bg-slate-50 text-slate-900 py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold text-blue-700">Core Capabilities</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
                Full-Lifecycle IT & Software Engineering Services
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Click any capability card to inspect deliverables, technical scope, and
                consultation options.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/services')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All {services.length || 10} Services
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-52 rounded-xl border border-slate-200 bg-white animate-pulse p-6"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.slice(0, 6).map((service, index) => {
                const Icon = getServiceIcon(service.icon);
                return (
                  <motion.article
                    key={service.id}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                    onClick={() => setSelectedService(service)}
                    className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-950/5 transition-colors cursor-pointer"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-mono text-slate-400 tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-950">{service.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {service.shortDescription}
                      </p>
                    </div>

                    <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 group-hover:text-blue-800">
                        Learn More
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3. Modern Technology-Themed Design Section */}
      <section className="bg-[#060D1F] text-white py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex">
              {customTechImg ? (
                <div className="relative w-full rounded-2xl overflow-hidden border border-white/15 min-h-[300px]">
                  <ResilientImage
                    src={customTechImg}
                    alt="Cloud and network automation infrastructure"
                    className="w-full h-full object-cover"
                    fallbackTitle="Cloud & Network Infrastructure"
                  />
                </div>
              ) : (
                <TechStackTopology />
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Layers className="w-5 h-5" />
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-white">
                {techShowcase?.title || 'Production Architecture & Infrastructure Control'}
              </h2>

              <p className="text-base text-slate-300 leading-relaxed">
                {techShowcase?.body ||
                  'Our engineers combine modern application frameworks with disciplined network automation and cloud operations to keep mission-critical systems fast and secure.'}
              </p>

              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <p className="text-xs font-medium text-slate-400">Active Technology Domains</p>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {groupedCategories.length > 0
                    ? groupedCategories.join(' · ')
                    : 'Programming · Frontend · Backend · Database · Testing · Networking · Cloud and DevOps'}
                </p>
              </div>

              <div>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                  onClick={() => navigate(techShowcase?.ctaLink || '/technologies')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  {techShowcase?.ctaLabel || 'View Technology Stack'}
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Interactive Why Clients Should Work With Us */}
      <section className="bg-white text-slate-900 py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-sm font-semibold text-blue-700">Client Assurance</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              {whyUs?.title || 'Why Organisations Partner With Techvanta Solutions'}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {whyUs?.body ||
                'Every system we ship is architected for maintainability, automated test coverage, and predictable operational cost.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reasons.map((reason, idx) => {
              const active = activeReasonIdx === idx;
              return (
                <motion.button
                  key={idx}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.975 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  onClick={() => setActiveReasonIdx(idx)}
                  className={`relative text-left rounded-xl border p-6 sm:p-7 transition-colors cursor-pointer ${
                    active
                      ? 'border-blue-500 bg-blue-50/40 shadow-md shadow-blue-950/5'
                      : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="why-us-active-ring"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-blue-500/30"
                    />
                  )}
                  <div className="relative z-10 flex items-start gap-3">
                    <motion.div
                      animate={active ? { scale: 1.12 } : { scale: 1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                      className="shrink-0 mt-1"
                    >
                      <CheckCircle2
                        className={`w-5 h-5 ${active ? 'text-blue-600' : 'text-slate-400'}`}
                      />
                    </motion.div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-slate-950">{reason.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {reason.description}
                      </p>
                      <AnimatePresence initial={false}>
                        {active && (
                          <motion.p
                            initial={{ opacity: 0, y: -4, filter: 'blur(3px)' }}
                            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.2 }}
                            className="pt-2 border-t border-blue-200/70 text-xs font-medium text-blue-700"
                          >
                            Included in every engagement · Documented milestones & review sign-off
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Final Conversion CTA */}
      <section className="bg-gradient-to-r from-[#061128] via-[#0C193D] to-[#1A1442] py-16 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Ready to Build or Modernise Your Digital Systems?
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Discuss your software, automation, or cloud roadmap directly with our Ahmedabad
              engineering team.
            </p>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            onClick={() => navigate('/contact')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-slate-950 hover:bg-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contact Us
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </section>

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />
    </div>
  );
}
