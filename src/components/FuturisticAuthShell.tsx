import React from 'react';
import { motion } from 'motion/react';
import { useSite } from '../context/SiteContext';
import { TechvantaLogo } from './TechvantaLogo';

export function FuturisticAuthShell({ children }: { children: React.ReactNode }) {
  const { site } = useSite();

  const logoUrl = site?.settings?.logoUrl;
  const companyName = site?.settings?.companyName || 'Techvanta Solutions';
  const tagline = site?.settings?.tagline || 'Innovate. Develop. Transform.';

  return (
    <div className="min-h-screen bg-[#040A17] text-slate-100 relative overflow-hidden flex flex-col items-center justify-center px-4 py-10">
      {/* Subtle futuristic atmospheric canvas */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(59,130,246,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(59,130,246,0.12) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            maskImage: 'radial-gradient(ellipse 65% 65% at 50% 50%, #000 25%, transparent 100%)',
          }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full bg-blue-600/15 blur-[130px]" />
        <div className="absolute -bottom-32 left-1/3 w-[420px] h-[420px] rounded-full bg-indigo-600/15 blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-7">
        {/* Animated Vector Company Logo */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex justify-center"
        >
          <TechvantaLogo
            size="hero"
            showTagline
            customLogoUrl={logoUrl}
            companyName={companyName}
            tagline={tagline}
          />
        </motion.div>

        {/* Sign In / Create Account Box */}
        <motion.div
          initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full relative rounded-2xl border border-white/15 bg-[#081228]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/75 to-transparent"
          />
          {children}
        </motion.div>
      </div>
    </div>
  );
}
