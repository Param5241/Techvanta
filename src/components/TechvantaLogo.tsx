import React from 'react';
import { motion } from 'motion/react';

export type TechvantaLogoSize = 'sidebar' | 'header' | 'footer' | 'hero';

interface TechvantaLogoProps {
  size?: TechvantaLogoSize;
  showTagline?: boolean;
  customLogoUrl?: string | null;
  companyName?: string;
  tagline?: string;
  className?: string;
}

const DEFAULT_LOGO_PATH = '/assets/aistudio/Logo_2d6dc28f.png';

const SIZE_MAP: Record<
  TechvantaLogoSize,
  {
    emblemClass: string;
    dividerHeight: string;
    titleClass: string;
    aWidth: string;
    aHeight: string;
    solutionsClass: string;
    taglineClass: string;
    gapClass: string;
  }
> = {
  sidebar: {
    emblemClass: 'w-9 h-9',
    dividerHeight: 'h-7',
    titleClass: 'text-[15px] tracking-[0.08em]',
    aWidth: 'w-[12px]',
    aHeight: 'h-[12px]',
    solutionsClass: 'text-[8px] tracking-[0.36em]',
    taglineClass: 'text-[8px] tracking-[0.03em]',
    gapClass: 'gap-2.5',
  },
  header: {
    emblemClass: 'w-11 h-11 sm:w-12 sm:h-12',
    dividerHeight: 'h-9 sm:h-10',
    titleClass: 'text-lg sm:text-[21px] tracking-[0.1em]',
    aWidth: 'w-[15px] sm:w-[17px]',
    aHeight: 'h-[15px] sm:h-[17px]',
    solutionsClass: 'text-[9px] sm:text-[10.5px] tracking-[0.42em]',
    taglineClass: 'text-[9.5px] sm:text-[10.5px] tracking-[0.03em]',
    gapClass: 'gap-3 sm:gap-3.5',
  },
  footer: {
    emblemClass: 'w-14 h-14 sm:w-16 sm:h-16',
    dividerHeight: 'h-12 sm:h-14',
    titleClass: 'text-2xl sm:text-[26px] tracking-[0.1em]',
    aWidth: 'w-[19px] sm:w-[21px]',
    aHeight: 'h-[19px] sm:h-[21px]',
    solutionsClass: 'text-xs sm:text-[13px] tracking-[0.44em]',
    taglineClass: 'text-xs sm:text-[13px] tracking-[0.03em]',
    gapClass: 'gap-4',
  },
  hero: {
    emblemClass: 'w-16 h-16 sm:w-20 sm:h-20',
    dividerHeight: 'h-14 sm:h-16',
    titleClass: 'text-[26px] sm:text-[34px] tracking-[0.1em]',
    aWidth: 'w-[21px] sm:w-[27px]',
    aHeight: 'h-[21px] sm:h-[27px]',
    solutionsClass: 'text-xs sm:text-[15px] tracking-[0.45em]',
    taglineClass: 'text-xs sm:text-sm tracking-[0.04em]',
    gapClass: 'gap-4 sm:gap-5',
  },
};

function StylizedA({
  withBlueTriangle = false,
  widthClass,
  heightClass,
}: {
  withBlueTriangle?: boolean;
  widthClass: string;
  heightClass: string;
}) {
  return (
    <svg
      viewBox="0 0 24 22"
      aria-hidden="true"
      className={`inline-block shrink-0 ${widthClass} ${heightClass} -mx-[0.02em] translate-y-[-0.03em]`}
    >
      {/* Left & right slanted legs (chevron A) */}
      <path
        d="M12 1.5 L22.5 21 H17.6 L12 9.4 L6.4 21 H1.5 Z"
        fill="#FFFFFF"
      />
      {withBlueTriangle && (
        <motion.path
          d="M12 12.2 L16.2 21 H7.8 Z"
          fill="#2563EB"
          animate={{ opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </svg>
  );
}

export function TechvantaLogo({
  size = 'header',
  showTagline = true,
  customLogoUrl,
  companyName = 'Techvanta Solutions',
  tagline = 'Innovate. Develop. Transform.',
  className = '',
}: TechvantaLogoProps) {
  const isCustomUpload = Boolean(
    customLogoUrl && customLogoUrl.trim() && customLogoUrl !== DEFAULT_LOGO_PATH
  );

  if (isCustomUpload && customLogoUrl) {
    const heightMap: Record<TechvantaLogoSize, string> = {
      sidebar: 'h-10',
      header: 'h-12 sm:h-14',
      footer: 'h-14 sm:h-16',
      hero: 'h-16 sm:h-20',
    };
    return (
      <img
        src={customLogoUrl}
        alt={companyName}
        referrerPolicy="no-referrer"
        className={`${heightMap[size]} w-auto object-contain ${className}`}
      />
    );
  }

  const s = SIZE_MAP[size];
  const uid = React.useId().replace(/:/g, '');

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
      aria-label={companyName}
      className={`inline-flex items-center select-none whitespace-nowrap shrink-0 ${s.gapClass} ${className}`}
    >
      {/* Animated Geometric Monogram + Tilted Orbital Arc */}
      <svg
        viewBox="0 0 120 112"
        className={`${s.emblemClass} shrink-0 overflow-visible`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`topBar-${uid}`} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#00F0FF" />
            <stop offset="55%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          <linearGradient id={`leftLeg-${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#00C2FF" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>

          <linearGradient id={`mainStem-${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="60%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>

          <linearGradient id={`orbitArc-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="45%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#00E5FF" />
          </linearGradient>

          <radialGradient id={`orbitDot-${uid}`} cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="55%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </radialGradient>
        </defs>

        {/* Back portion of tilted orbital ring */}
        <g transform="translate(60 56) rotate(-36)">
          <motion.ellipse
            cx="0"
            cy="0"
            rx="50"
            ry="20"
            fill="none"
            stroke={`url(#orbitArc-${uid})`}
            strokeWidth="2.4"
            strokeOpacity="0.45"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          />
        </g>

        {/* Architectural T / IT Monogram */}
        <motion.g
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Left inner pillar */}
          <path
            d="M32 50 L45 43 V74 H32 Z"
            fill={`url(#leftLeg-${uid})`}
          />
          {/* Main T vertical stem */}
          <path
            d="M52 38 H68 V83 L52 99 Z"
            fill={`url(#mainStem-${uid})`}
          />
          {/* Top angled futuristic wing bar */}
          <path
            d="M10 38 L31 19 H104 L85 38 Z"
            fill={`url(#topBar-${uid})`}
          />
        </motion.g>

        {/* Front sweeping orbital crescent & animated orbiting satellite node */}
        <g transform="translate(60 56) rotate(-36)">
          <motion.path
            d="M -50 0 A 50 20 0 0 0 50 0"
            fill="none"
            stroke={`url(#orbitArc-${uid})`}
            strokeWidth="4.2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.0, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          />

          {/* Subtle shimmer pulse travelling along front orbit */}
          <motion.path
            d="M -50 0 A 50 20 0 0 0 50 0"
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="18 140"
            animate={{ strokeDashoffset: [0, -158] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'linear' }}
          />

          {/* Orbiting node gliding smoothly along the exact elliptical perimeter (rx=50, ry=20) */}
          <motion.g
            animate={{
              x: [
                47.77, 41.22, 31.11, 18.35, 3.92, -10.85, -24.71, -36.51, -45.22, -49.84, -49.94,
                -45.49, -36.9, -25.19, -11.39, 3.36, 17.83, 30.67, 40.89, 47.6, 50.0, 47.77,
              ],
              y: [
                -5.91, -11.35, -15.69, -18.6, -19.94, -19.52, -17.39, -13.68, -8.68, -2.93, 2.75,
                8.32, 13.42, 17.24, 19.47, 19.95, 18.68, 15.81, 11.53, 6.13, 0.2, -5.91,
              ],
            }}
            transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
          >
            <motion.circle
              cx="0"
              cy="0"
              r="7.5"
              fill="#38BDF8"
              opacity="0.25"
              animate={{ scale: [1, 1.35, 1], opacity: [0.2, 0.42, 0.2] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            />
            <circle cx="0" cy="0" r="4.6" fill={`url(#orbitDot-${uid})`} />
          </motion.g>
        </g>
      </svg>

      {/* Vertical Hairline Divider */}
      <div
        aria-hidden="true"
        className={`w-px ${s.dividerHeight} bg-gradient-to-b from-transparent via-white/45 to-transparent shrink-0`}
      />

      {/* Wordmark + Subtext + Tagline */}
      <div className="flex flex-col justify-center leading-none">
        <div
          className={`flex items-center font-extrabold text-white ${s.titleClass}`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <span>TECHV</span>
          <StylizedA withBlueTriangle widthClass={s.aWidth} heightClass={s.aHeight} />
          <span>NT</span>
          <StylizedA widthClass={s.aWidth} heightClass={s.aHeight} />
        </div>

        <div
          className={`mt-1 text-slate-100 font-light uppercase ${s.solutionsClass}`}
          style={{ fontFamily: 'var(--font-body)' }}
        >
          SOLUTIONS
        </div>

        {showTagline && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={`mt-1.5 text-blue-400 font-medium ${s.taglineClass}`}
          >
            {tagline}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
