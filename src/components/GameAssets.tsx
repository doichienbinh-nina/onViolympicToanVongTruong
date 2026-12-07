import React, { useState } from 'react';
import { TopicId } from '../types/quiz';
import { AvatarId } from '../game/types';
import worldHeroSkyIslands from '../assets/images/world_hero_sky_islands_1796629980031.jpg';
import islandKnowledgeAcademy from '../assets/images/island_knowledge_academy_1796629981105.jpg';
import islandAdventureQuest from '../assets/images/island_adventure_quest_1796629981802.jpg';
import islandChampionsArena from '../assets/images/island_champions_arena_1796629982759.jpg';
import islandSummitMountain from '../assets/images/island_summit_mountain_1796629984643.jpg';
import islandTrainingValley from '../assets/images/island_training_valley_1796631598520.jpg';
import mascotMathRobot from '../assets/images/mascot_math_robot_1796629984776.jpg';
import avatarAstroKnight from '../assets/images/avatar_astro_knight_1796633643695.jpg';
import avatarStarMage from '../assets/images/avatar_star_mage_1796633645817.jpg';
import avatarSkyRanger from '../assets/images/avatar_sky_ranger_1796633645044.jpg';
import avatarCrystalGuardian from '../assets/images/avatar_crystal_guardian_1796633645824.jpg';

export const GAME_IMAGES = {
  worldHero: worldHeroSkyIslands,
  knowledgeAcademy: islandKnowledgeAcademy,
  adventureQuest: islandAdventureQuest,
  championsArena: islandChampionsArena,
  summitMountain: islandSummitMountain,
  trainingValley: islandTrainingValley,
  mascotRobot: mascotMathRobot,
} as const;

export const AVATAR_IMAGES: Record<AvatarId, string> = {
  'astro-knight': avatarAstroKnight,
  'star-mage': avatarStarMage,
  'sky-ranger': avatarSkyRanger,
  'crystal-guardian': avatarCrystalGuardian,
  'robot-pi4': mascotMathRobot,
};

export const AvatarPortrait: React.FC<{
  avatarId: AvatarId;
  alt: string;
  className?: string;
  ringClass?: string;
}> = ({ avatarId, alt, className = 'w-12 h-12', ringClass = 'ring-[#20D9F5]' }) => {
  const src = AVATAR_IMAGES[avatarId] ?? AVATAR_IMAGES['astro-knight'];
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-2xl ring-2 ${ringClass} shadow-sm ${className}`}
    >
      <GameArtwork
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        fallbackTitle="Chiến binh"
      />
    </div>
  );
};

interface GameArtworkProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackGradient?: string;
  eager?: boolean;
}

/**
 * Resilient game illustration container with graceful styled SVG fallback (Zero-Broken-Image Policy).
 */
export const GameArtwork: React.FC<GameArtworkProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackGradient = 'from-[#101C3D] via-[#1E3A8A] to-[#2563EB]',
  eager = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br ${fallbackGradient} flex flex-col items-center justify-center p-4 text-center text-white ${className}`}
      >
        <EnergyCrystalSvg className="w-10 h-10 mb-2" />
        {fallbackTitle && (
          <span className="font-game-display font-bold text-sm tracking-wide">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

/** Brand Crest Shield — Math Warriors */
export const WarriorCrestSvg: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="mwShieldBg" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="55%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#8B5CF6" />
      </linearGradient>
      <linearGradient id="mwGoldRim" x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE58F" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    <path
      d="M24 4L40 10.5V23.5C40 33.4 33.1 40.8 24 44C14.9 40.8 8 33.4 8 23.5V10.5L24 4Z"
      fill="url(#mwShieldBg)"
      stroke="url(#mwGoldRim)"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <path
      d="M24 11L26.9 17.7L34.1 18.4L28.7 23.1L30.3 30.2L24 26.5L17.7 30.2L19.3 23.1L13.9 18.4L21.1 17.7L24 11Z"
      fill="#FFC83D"
      stroke="#FFF7D6"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/** Glowing Energy Crystal SVG */
export const EnergyCrystalSvg: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <polygon points="18,3 29,14 18,33 7,14" fill="#20D9F5" stroke="#E0F9FF" strokeWidth="1.5" strokeLinejoin="round" />
    <polygon points="18,3 29,14 18,16" fill="#7CEBFF" />
    <polygon points="18,3 7,14 18,16" fill="#0EA5E9" opacity="0.6" />
    <polygon points="18,16 29,14 18,33" fill="#0284C7" opacity="0.55" />
  </svg>
);

/** 3D Stylized Trophy Cup SVG */
export const TrophyCupSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="mwTrophyGold" x1="14" y1="8" x2="50" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF0A6" />
        <stop offset="45%" stopColor="#FFC83D" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>
    <path d="M18 14H10C10 24 14 29 21 30" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
    <path d="M46 14H54C54 24 50 29 43 30" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
    <path
      d="M17 10H47V24C47 33.4 40.3 40 32 40C23.7 40 17 33.4 17 24V10Z"
      fill="url(#mwTrophyGold)"
      stroke="#B45309"
      strokeWidth="2"
    />
    <rect x="28" y="39" width="8" height="9" fill="#EAB308" />
    <rect x="20" y="48" width="24" height="6" rx="3" fill="#101C3D" stroke="#FFC83D" strokeWidth="2" />
    <path
      d="M32 16L34.1 20.6L39.1 21.1L35.3 24.4L36.4 29.3L32 26.8L27.6 29.3L28.7 24.4L24.9 21.1L29.9 20.6L32 16Z"
      fill="#FFFBEB"
    />
  </svg>
);

/** Domain realm metadata mapping each REAL TopicId to an adventure realm (preserves exact taxonomy) */
export const TOPIC_REALM_META: Record<
  TopicId,
  {
    realmName: string;
    gradient: string;
    borderHover: string;
    badgeText: string;
  }
> = {
  numbers: {
    realmName: 'Thành phố Số học',
    gradient: 'from-[#2563EB] to-[#0EA5E9]',
    borderHover: 'hover:border-[#2563EB]',
    badgeText: 'text-[#1D4ED8]',
  },
  operations: {
    realmName: 'Rừng Phép tính',
    gradient: 'from-[#4F46E5] to-[#8B5CF6]',
    borderHover: 'hover:border-[#6366F1]',
    badgeText: 'text-[#4338CA]',
  },
  fractions: {
    realmName: 'Đảo Phân số Pha lê',
    gradient: 'from-[#9333EA] to-[#EC4899]',
    borderHover: 'hover:border-[#9333EA]',
    badgeText: 'text-[#7E22CE]',
  },
  average: {
    realmName: 'Đài Cân Trung bình',
    gradient: 'from-[#7C3AED] to-[#2563EB]',
    borderHover: 'hover:border-[#7C3AED]',
    badgeText: 'text-[#6D28D9]',
  },
  measurement: {
    realmName: 'Tháp Đo lường',
    gradient: 'from-[#059669] to-[#22C55E]',
    borderHover: 'hover:border-[#10B981]',
    badgeText: 'text-[#047857]',
  },
  geometry: {
    realmName: 'Vương quốc Hình học',
    gradient: 'from-[#D97706] to-[#FFC83D]',
    borderHover: 'hover:border-[#F59E0B]',
    badgeText: 'text-[#B45309]',
  },
  'word-problems': {
    realmName: 'Hòn đảo Toán lời văn',
    gradient: 'from-[#E11D48] to-[#FF647C]',
    borderHover: 'hover:border-[#F43F5E]',
    badgeText: 'text-[#BE123C]',
  },
  'logic-time': {
    realmName: 'Mê cung Logic & Thời gian',
    gradient: 'from-[#0284C7] to-[#20D9F5]',
    borderHover: 'hover:border-[#0EA5E9]',
    badgeText: 'text-[#0369A1]',
  },
};

/** Hand-crafted themed vector emblems for each of the 8 real Math Grade 4 topics */
export const TopicEmblemSvg: React.FC<{ topicId: TopicId; className?: string }> = ({
  topicId,
  className = 'w-11 h-11',
}) => {
  switch (topicId) {
    case 'numbers':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="14" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="2" />
          <rect x="11" y="25" width="7" height="12" rx="2" fill="#2563EB" />
          <rect x="20.5" y="18" width="7" height="19" rx="2" fill="#0EA5E9" />
          <rect x="30" y="11" width="7" height="26" rx="2" fill="#8B5CF6" />
          <circle cx="33.5" cy="9" r="2.5" fill="#FFC83D" />
        </svg>
      );
    case 'operations':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="14" fill="#EEF2FF" stroke="#A5B4FC" strokeWidth="2" />
          <path d="M16 12V20M12 16H20" stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" />
          <path d="M29 16H36" stroke="#8B5CF6" strokeWidth="3" strokeLinecap="round" />
          <path d="M13 29L19 35M19 29L13 35" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <path d="M28 32H36" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="27.5" r="1.8" fill="#22C55E" />
          <circle cx="32" cy="36.5" r="1.8" fill="#22C55E" />
        </svg>
      );
    case 'fractions':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="14" fill="#FAF5FF" stroke="#D8B4FE" strokeWidth="2" />
          <circle cx="24" cy="24" r="13" fill="#E9D5FF" stroke="#8B5CF6" strokeWidth="2.2" />
          <path d="M24 24V11A13 13 0 0 1 37 24H24Z" fill="#8B5CF6" />
          <path d="M24 24H37A13 13 0 0 1 24 37V24Z" fill="#20D9F5" />
          <line x1="24" y1="11" x2="24" y2="37" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="11" y1="24" x2="37" y2="24" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );
    case 'average':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="14" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="2" />
          <line x1="12" y1="22" x2="36" y2="22" stroke="#101C3D" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24 14V35M17 35H31" stroke="#7C3AED" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M12 22L15.5 29H8.5L12 22Z" fill="#FFC83D" />
          <path d="M36 22L39.5 29H32.5L36 22Z" fill="#20D9F5" />
          <circle cx="24" cy="14" r="3" fill="#FFC83D" />
        </svg>
      );
    case 'measurement':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="14" fill="#ECFDF5" stroke="#86EFAC" strokeWidth="2" />
          <rect x="11" y="16" width="26" height="16" rx="4" fill="#22C55E" />
          <path d="M16 16V22M21 16V20M26 16V22M31 16V20" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="27" r="2.2" fill="#FEF08A" />
        </svg>
      );
    case 'geometry':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="14" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="2" />
          <polygon points="24,10 37,34 11,34" fill="#FFC83D" stroke="#B45309" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="15" y="27" width="5" height="5" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="24" cy="10" r="2.5" fill="#2563EB" />
        </svg>
      );
    case 'word-problems':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="14" fill="#FFF1F2" stroke="#FDA4AF" strokeWidth="2" />
          <rect x="11" y="15" width="16" height="6" rx="3" fill="#2563EB" />
          <rect x="11" y="25" width="26" height="6" rx="3" fill="#FF647C" />
          <line x1="27" y1="13" x2="27" y2="33" stroke="#101C3D" strokeWidth="1.8" strokeDasharray="3 2" />
        </svg>
      );
    case 'logic-time':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="14" fill="#ECFEFF" stroke="#67E8F9" strokeWidth="2" />
          <circle cx="24" cy="24" r="12.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M24 16V24L30 27" stroke="#101C3D" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24" cy="24" r="2" fill="#20D9F5" />
        </svg>
      );
  }
};

export type MascotMood = 'welcome' | 'cheer' | 'encourage' | 'victory';

interface MascotCompanionProps {
  mood?: MascotMood;
  message: string;
  compact?: boolean;
  darkSurface?: boolean;
}

/** Original friendly robot companion Pi-4 guiding Grade 4 warriors */
export const MascotCompanion: React.FC<MascotCompanionProps> = ({
  mood = 'welcome',
  message,
  compact = false,
  darkSurface = false,
}) => {
  const ringColor =
    mood === 'cheer' || mood === 'victory'
      ? 'ring-[#22C55E]'
      : mood === 'encourage'
        ? 'ring-[#FFC83D]'
        : 'ring-[#20D9F5]';

  return (
    <div
      className={`flex items-center gap-3.5 ${
        compact ? '' : 'rounded-2xl p-3.5 sm:p-4'
      } ${
        !compact && darkSurface
          ? 'bg-[#101C3D]/80 border border-white/15 text-white'
          : !compact
            ? 'bg-[#F5FAFF] border border-sky-200/80 text-[#101C3D]'
            : ''
      }`}
    >
      <div
        className={`relative shrink-0 rounded-2xl overflow-hidden ring-2 ${ringColor} shadow-md ${
          compact ? 'w-12 h-12' : 'w-14 h-14 sm:w-16 sm:h-16'
        } ${mood === 'cheer' || mood === 'victory' ? 'animate-float-gentle' : ''}`}
      >
        <GameArtwork
          src={GAME_IMAGES.mascotRobot}
          alt="Linh vật Robot Pi-4 đồng hành học Toán"
          className="w-full h-full object-cover"
          fallbackTitle="Pi-4"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p
          className={`text-xs font-bold tracking-wide ${
            darkSurface ? 'text-[#20D9F5]' : 'text-[#2563EB]'
          }`}
        >
          Robot Pi-4 đồng hành
        </p>
        <p
          className={`mt-0.5 text-sm leading-snug ${
            darkSurface ? 'text-slate-100' : 'text-[#101C3D]'
          }`}
        >
          {message}
        </p>
      </div>
    </div>
  );
};
