import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  HardDrive,
  Home,
  Loader2,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import { getProfileDisplayLabel, useGameConfig, useGameProfile, useLevel, useXP } from '../game';
import { AvatarPortrait, EnergyCrystalSvg } from './GameAssets';

interface GameHUDProps {
  variant?: 'full' | 'compact';
  showHomeButton?: boolean;
  muted?: boolean;
  reducedMotion?: boolean;
  suppressXpEffects?: boolean;
  onOpenProfile?: () => void;
  onOpenPassport?: () => void;
  onGoHome?: () => void;
  onToggleMute?: () => void;
  className?: string;
}

function formatPercentVi(pct: number): string {
  return Number.isInteger(pct) ? `${pct}%` : `${pct.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%`;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  variant = 'full',
  showHomeButton = false,
  reducedMotion = false,
  suppressXpEffects = false,
  onOpenProfile,
  onOpenPassport,
  onGoHome,
  className = '',
}) => {
  const config = useGameConfig();
  const { profile, storageStatus } = useGameProfile();
  const levelInfo = useLevel();
  const xpInfo = useXP();

  // Brief non-continuous soft glow pulse on XP bar when real XP is granted
  const [xpPulsing, setXpPulsing] = useState(false);

  useEffect(() => {
    if (
      !config.enableGamification ||
      !config.enableXPAnimation ||
      suppressXpEffects ||
      reducedMotion ||
      xpInfo.lastXpPulseAt === 0
    ) {
      return;
    }
    setXpPulsing(true);
    const id = window.setTimeout(() => setXpPulsing(false), 850);
    return () => window.clearTimeout(id);
  }, [
    config.enableGamification,
    config.enableXPAnimation,
    reducedMotion,
    suppressXpEffects,
    xpInfo.lastXpPulseAt,
  ]);

  if (!config.enableGamification || !config.enableGameHUD) {
    return null;
  }

  const displayName = getProfileDisplayLabel(profile);

  const saveIndicator = (() => {
    switch (storageStatus.saveState) {
      case 'saving':
        return {
          icon: <Loader2 className="w-3.5 h-3.5 animate-spin text-[#20D9F5]" />,
          text: 'Đang lưu tiến độ...',
          tone: 'text-sky-200',
        };
      case 'error':
        return {
          icon: <AlertTriangle className="w-3.5 h-3.5 text-[#FF647C]" />,
          text: 'Lưu dữ liệu thất bại',
          tone: 'text-[#FFE4E8]',
        };
      case 'unavailable':
        return {
          icon: <HardDrive className="w-3.5 h-3.5 text-[#FFC83D]" />,
          text: 'Lưu tạm trên trình duyệt',
          tone: 'text-[#FFE8A3]',
        };
      default:
        return {
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />,
          text: 'Đã lưu trên thiết bị',
          tone: 'text-emerald-200',
        };
    }
  })();

  // ===================== COMPACT ARENA HUD (Section 12.4) =====================
  if (variant === 'compact') {
    return (
      <div
        className={`flex items-center justify-between gap-3 px-3.5 py-2 rounded-2xl bg-[#101C3D] border border-[#20D9F5]/30 text-white shadow-[0_6px_18px_rgba(16,28,61,0.22)] ${className}`}
        aria-label="Thanh nhân vật Chiến binh thu gọn"
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {/* Small Avatar with Level Crest */}
          <div className="relative shrink-0">
            <AvatarPortrait
              avatarId={profile.avatarId}
              alt={displayName}
              className="w-8 h-8 rounded-xl"
              ringClass="ring-[#20D9F5]"
            />
            <span className="absolute -bottom-1 -right-1.5 px-1 py-0.25 rounded-md bg-gradient-to-b from-[#FFE58F] to-[#F59E0B] text-[#101C3D] text-[10px] font-extrabold font-mono leading-tight shadow-xs border border-[#FFF7D6]">
              {levelInfo.isMaxLevel ? 'MAX' : `L${levelInfo.level}`}
            </span>
          </div>

          <div className="min-w-0 flex-1 max-w-md">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold leading-none">
              <span className="truncate text-white">
                {displayName}{' '}
                <span className="text-[#FFC83D] font-mono tabular-nums">
                  · {levelInfo.isMaxLevel ? 'MAX LEVEL' : `Lv.${levelInfo.level}`}
                </span>
              </span>
              <span className="hidden sm:inline font-mono text-[#20D9F5] tabular-nums whitespace-nowrap">
                {xpInfo.totalXp.toLocaleString('vi-VN')} XP
              </span>
            </div>

            <div
              className={`mt-1.5 h-2 rounded-full bg-[#0A132B] border border-white/15 overflow-hidden p-[1px] transition-shadow duration-300 ${
                xpPulsing ? 'ring-2 ring-[#FFC83D]/60' : ''
              }`}
              role="progressbar"
              aria-valuenow={xpInfo.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={
                levelInfo.isMaxLevel
                  ? 'Đã đạt cấp độ tối đa MAX LEVEL'
                  : `Tiến độ XP lên Level ${levelInfo.nextLevel}`
              }
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FFC83D] to-[#FFF0A6] transition-all duration-500"
                style={{
                  width: `${xpInfo.progressPercent > 0 ? Math.max(3, xpInfo.progressPercent) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!levelInfo.isMaxLevel && (
            <span className="hidden md:inline text-[11px] font-mono text-slate-300 tabular-nums whitespace-nowrap">
              Còn {xpInfo.xpNeededForNext.toLocaleString('vi-VN')} XP
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${saveIndicator.tone}`}
            title={storageStatus.errorMessage ?? saveIndicator.text}
          >
            {saveIndicator.icon}
            <span className="hidden lg:inline">{saveIndicator.text}</span>
          </span>
          {showHomeButton && onGoHome && (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-[#20D9F5]" />
              <span className="hidden sm:inline">Thế giới</span>
            </button>
          )}
          {onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2563EB]/45 hover:bg-[#2563EB]/70 border border-[#20D9F5]/30 text-[11px] font-bold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-[#FFC83D]" />
              <span>Hồ sơ</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // ===================== FULL RPG GAME HUD (Section 12.1–12.3) =====================
  return (
    <section
      aria-label="Thanh thông tin Chiến binh MATH WARRIORS"
      className={`relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#101C3D] via-[#15285A] to-[#0E1938] text-white border-2 border-[#20D9F5]/35 shadow-[0_12px_32px_rgba(16,28,61,0.24)] ${className}`}
    >
      {/* Layered Sci-Fi RPG top energy accent line */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-[#2563EB] via-[#20D9F5] to-[#FFC83D]"
      />

      <div className="relative z-10 px-4 sm:px-6 py-4 sm:py-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 sm:gap-5">
        {/* Left: Layered 3D Avatar Frame + Golden Level Crest + Identity */}
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative shrink-0">
            <div
              aria-hidden="true"
              className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-[#20D9F5]/45 via-[#2563EB]/30 to-[#FFC83D]/55 blur-[3px]"
            />
            <div className="relative p-1 rounded-2xl bg-[#0B1430] border border-[#20D9F5]/60 shadow-inner">
              <AvatarPortrait
                avatarId={profile.avatarId}
                alt={displayName}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl"
                ringClass="ring-[#FFC83D]/80"
              />
            </div>

            {/* 3D Golden Level Emblem */}
            <div
              className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-lg bg-gradient-to-b from-[#FFF0A6] via-[#FFC83D] to-[#D97706] text-[#101C3D] border border-[#FFFBEB] shadow-md flex items-center gap-1"
              title={
                levelInfo.isMaxLevel
                  ? `Cấp độ tối đa · Level ${levelInfo.level}`
                  : `Level ${levelInfo.level} – ${levelInfo.rankTitle}`
              }
            >
              <Shield className="w-3 h-3 fill-[#101C3D]/15 text-[#101C3D] shrink-0" />
              <span className="font-game-display text-[11px] font-extrabold font-mono leading-none tabular-nums">
                {levelInfo.isMaxLevel ? 'MAX' : `LV.${levelInfo.level}`}
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-game-display text-base sm:text-lg font-extrabold tracking-wide text-white uppercase truncate">
              {displayName}
            </p>
            <p className="mt-0.5 font-game-display text-xs sm:text-sm font-extrabold text-[#FFC83D] tracking-wide truncate">
              {levelInfo.isMaxLevel
                ? `MAX LEVEL (${levelInfo.level}) – ${levelInfo.rankTitle.toUpperCase()}`
                : `LEVEL ${levelInfo.level} – ${levelInfo.rankTitle.toUpperCase()}`}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1 font-mono font-bold text-[#20D9F5] tabular-nums">
                <EnergyCrystalSvg className="w-4 h-4 shrink-0" />
                {levelInfo.isMaxLevel || levelInfo.nextLevelXp === null
                  ? `${xpInfo.totalXp.toLocaleString('vi-VN')} XP · MAX LEVEL`
                  : `${xpInfo.totalXp.toLocaleString('vi-VN')} XP / ${levelInfo.nextLevelXp.toLocaleString('vi-VN')} XP`}
              </span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span
                className={`inline-flex items-center gap-1.5 font-semibold ${saveIndicator.tone}`}
                title={storageStatus.errorMessage ?? saveIndicator.text}
              >
                {saveIndicator.icon}
                <span>{saveIndicator.text}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Center: Golden XP Progress Bar + Exact Target */}
        <div className="flex-1 xl:max-w-[420px] min-w-0 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="text-[#FFE8A3] inline-flex items-center gap-1.5 min-w-0 truncate">
              <Sparkles className="w-3.5 h-3.5 text-[#FFC83D] shrink-0" />
              <span className="truncate">
                {levelInfo.isMaxLevel
                  ? 'Đã đạt cấp độ cao nhất – tiếp tục tích lũy XP huyền thoại!'
                  : `Còn ${xpInfo.xpNeededForNext.toLocaleString('vi-VN')} XP để đạt Level ${levelInfo.nextLevel}`}
              </span>
            </span>
            <span className="font-mono text-[#20D9F5] tabular-nums shrink-0">
              {formatPercentVi(xpInfo.progressPercent)}
            </span>
          </div>

          <div
            className={`relative h-3.5 rounded-full bg-[#091229] border border-[#20D9F5]/35 overflow-hidden p-0.5 shadow-inner transition-shadow duration-300 ${
              xpPulsing ? 'ring-2 ring-[#FFC83D]/70 shadow-[0_0_16px_rgba(255,200,61,0.45)]' : ''
            }`}
            role="progressbar"
            aria-valuenow={xpInfo.progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={
              levelInfo.isMaxLevel
                ? 'MAX LEVEL 100%'
                : `Tiến trình Level ${levelInfo.level}: ${formatPercentVi(xpInfo.progressPercent)}`
            }
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D97706] via-[#FFC83D] to-[#FFF3B0] transition-all duration-500 shadow-[0_0_10px_rgba(255,200,61,0.5)]"
              style={{
                width: `${xpInfo.progressPercent > 0 ? Math.max(3, xpInfo.progressPercent) : 0}%`,
              }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 tabular-nums">
            <span>
              Mốc Lv.{levelInfo.level}: {levelInfo.currentLevelFloorXp.toLocaleString('vi-VN')} XP
            </span>
            <span>
              {levelInfo.isMaxLevel || levelInfo.nextLevelXp === null
                ? 'MAX LEVEL'
                : `Mốc Lv.${levelInfo.nextLevel}: ${levelInfo.nextLevelXp.toLocaleString('vi-VN')} XP`}
            </span>
          </div>
        </div>

        {/* Right: RPG Action Controls (Profile, Passport, Home if applicable) */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {showHomeButton && onGoHome && (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-[#20D9F5]" />
              <span>Trang chủ</span>
            </button>
          )}

          {onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="btn-game btn-game-royal inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>Hồ sơ Chiến binh</span>
            </button>
          )}

          {onOpenPassport && (
            <button
              type="button"
              onClick={onOpenPassport}
              title="Sao lưu & khôi phục Hộ chiếu Chiến binh"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#FFC83D]" />
              <span>Hộ chiếu</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
