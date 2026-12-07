import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, Download, Shield, Sparkles, Star, X } from 'lucide-react';
import { getProfileDisplayLabel, useGameConfig, useGameNotifications, useGameProfile } from '../game';
import { soundEngine } from '../utils/sound';
import { AvatarPortrait, EnergyCrystalSvg } from './GameAssets';

interface LevelUpModalProps {
  reducedMotion?: boolean;
  effectsEnabled?: boolean;
  onOpenPassport?: () => void;
}

/**
 * Section 14 — LEVEL UP – CHIẾN BINH THĂNG CẤP!
 * - Celebrates single or multi-level jumps in ONE consolidated 3D RPG modal at safe moments.
 * - Never shows unimplemented coins/items/badges.
 * - Dismissing persists lastCelebratedLevel in IndexedDB so reloading never replays it.
 */
export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  reducedMotion = false,
  effectsEnabled = true,
  onOpenPassport,
}) => {
  const config = useGameConfig();
  const { activeLevelUp, dismissLevelUp } = useGameNotifications();
  const { profile } = useGameProfile();

  const celebrationEnabled =
    config.enableGamification && config.enableLevelSystem && config.enableLevelUpAnimation;

  useEffect(() => {
    if (!activeLevelUp || !celebrationEnabled) return;
    if (config.enableGameSound) {
      soundEngine.playVictory();
    }

    const prefersReduced =
      reducedMotion ||
      document.documentElement.getAttribute('data-reduced-motion') === 'true' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (effectsEnabled && !prefersReduced) {
      confetti({
        particleCount: 95,
        spread: 76,
        origin: { y: 0.5 },
        colors: ['#FFC83D', '#20D9F5', '#2563EB', '#8B5CF6', '#22C55E', '#FFFFFF'],
      });
    }
  }, [activeLevelUp, celebrationEnabled, config.enableGameSound, effectsEnabled, reducedMotion]);

  useEffect(() => {
    if (!activeLevelUp || !celebrationEnabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissLevelUp();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLevelUp, celebrationEnabled, dismissLevelUp]);

  if (!activeLevelUp || !celebrationEnabled) return null;

  const displayName = getProfileDisplayLabel(profile);
  const multiJump = activeLevelUp.levelsCrossed.length > 1;
  const xpToNext =
    activeLevelUp.isMaxLevel || activeLevelUp.nextLevelXp === null
      ? 0
      : Math.max(0, activeLevelUp.nextLevelXp - activeLevelUp.totalXp);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="levelup-modal-title"
      className="fixed inset-0 z-50 bg-[#101C3D]/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={dismissLevelUp}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-md rounded-3xl overflow-hidden bg-gradient-to-b from-[#172B5E] via-[#101C3D] to-[#0A132B] text-white border-2 border-[#FFC83D]/80 shadow-[0_24px_64px_rgba(10,19,43,0.65)] ${
          reducedMotion ? '' : 'animate-pop-in'
        }`}
      >
        {/* Top Radiant Gold-Cyan Accent Strip */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#20D9F5] via-[#FFC83D] to-[#8B5CF6]"
        />

        <button
          type="button"
          onClick={dismissLevelUp}
          aria-label="Đóng thông báo thăng cấp"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-slate-200 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="px-6 pt-7 pb-6 text-center space-y-4">
          {/* Header */}
          <div className="space-y-1">
            <div className="inline-flex items-center justify-center gap-1.5 text-xs font-extrabold tracking-wider text-[#20D9F5] uppercase">
              <Sparkles className="w-4 h-4 text-[#FFC83D]" />
              <span>LEVEL UP – CHIẾN BINH THĂNG CẤP!</span>
              <Sparkles className="w-4 h-4 text-[#FFC83D]" />
            </div>
            <p className="font-game-display text-sm font-extrabold text-[#FFC83D] tracking-wide uppercase">
              CHÚC MỪNG CHIẾN BINH {displayName}!
            </p>
          </div>

          {/* 3D Avatar + Flanking Energy Crystals + Golden Level Crest */}
          <div className="relative flex items-center justify-center gap-4 pt-1">
            <EnergyCrystalSvg
              className={`w-9 h-9 ${reducedMotion ? '' : 'animate-float-gentle'}`}
            />

            <div className="relative inline-flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-[#FFC83D]/40 via-[#20D9F5]/30 to-[#8B5CF6]/40 blur-lg"
              />
              <div className="relative p-1.5 rounded-3xl bg-[#0A132B] border-2 border-[#FFC83D] shadow-xl">
                <AvatarPortrait
                  avatarId={profile.avatarId}
                  alt={displayName}
                  className="w-24 h-24 rounded-2xl"
                  ringClass="ring-2 ring-[#20D9F5]"
                />
              </div>
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-xl bg-gradient-to-b from-[#FFF3B0] via-[#FFC83D] to-[#D97706] text-[#101C3D] border border-[#FFFBEB] shadow-lg inline-flex items-center gap-1 whitespace-nowrap">
                <Shield className="w-3.5 h-3.5 fill-[#101C3D]/15 text-[#101C3D]" />
                <span className="font-game-display text-xs font-extrabold font-mono tabular-nums">
                  {activeLevelUp.isMaxLevel ? 'MAX LEVEL' : `LEVEL ${activeLevelUp.newLevel}`}
                </span>
              </div>
            </div>

            <EnergyCrystalSvg
              className={`w-9 h-9 ${reducedMotion ? '' : 'animate-float-gentle'}`}
            />
          </div>

          {/* Level & New Rank Title */}
          <div className="pt-3">
            <h2
              id="levelup-modal-title"
              className="font-game-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight tabular-nums"
            >
              LEVEL {activeLevelUp.newLevel}
            </h2>
            <p className="mt-1 font-game-display text-lg sm:text-xl font-extrabold text-[#FFC83D] uppercase tracking-wide">
              {activeLevelUp.newTitle}
            </p>
            {multiJump && (
              <p className="mt-1 text-xs font-bold text-[#20D9F5]">
                Vượt liền {activeLevelUp.levelsCrossed.length} cấp độ (Level {activeLevelUp.oldLevel}{' '}
                → Level {activeLevelUp.newLevel})!
              </p>
            )}
            <p className="mt-2 text-sm text-slate-200 leading-relaxed max-w-xs mx-auto">
              Con đã tiến thêm một bước trên hành trình chinh phục tri thức!
            </p>
          </div>

          {/* 3 Golden Stars */}
          <div className="flex items-center justify-center gap-2" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <Star
                key={i}
                className={`w-6 h-6 fill-[#FFC83D] text-[#FFC83D] ${
                  reducedMotion ? '' : 'animate-star-burst'
                }`}
                style={reducedMotion ? undefined : { animationDelay: `${i * 90}ms` }}
              />
            ))}
          </div>

          {/* Total XP & Next Level Target */}
          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
              <p className="text-[11px] text-slate-300">Tổng kinh nghiệm</p>
              <p className="mt-0.5 text-lg font-extrabold text-[#FFC83D] font-mono tabular-nums">
                {activeLevelUp.totalXp.toLocaleString('vi-VN')} XP
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
              <p className="text-[11px] text-slate-300">
                {activeLevelUp.isMaxLevel
                  ? 'Trạng thái cấp độ'
                  : `Mục tiêu Level ${activeLevelUp.newLevel + 1}`}
              </p>
              <p className="mt-0.5 text-lg font-extrabold text-[#20D9F5] font-mono tabular-nums">
                {activeLevelUp.isMaxLevel
                  ? 'MAX LEVEL'
                  : `Còn ${xpToNext.toLocaleString('vi-VN')} XP`}
              </p>
            </div>
          </div>

          {/* Primary & Secondary Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={dismissLevelUp}
              className="btn-game btn-game-gold flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-extrabold rounded-2xl cursor-pointer"
            >
              <span>Tiếp tục hành trình</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {onOpenPassport && (
              <button
                type="button"
                onClick={() => {
                  dismissLevelUp();
                  onOpenPassport();
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#20D9F5]" />
                <span>Sao lưu Hộ chiếu</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
