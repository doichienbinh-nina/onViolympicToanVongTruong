import React from 'react';
import { Award, CheckCircle2, Crown, RotateCcw, Shield, Sparkles } from 'lucide-react';
import { useGameConfig, useGameNotifications, XPRewardType } from '../game';

interface XPRewardToastProps {
  reducedMotion?: boolean;
}

function getRewardVisual(type: XPRewardType) {
  switch (type) {
    case 'PERFECT_EXAM':
      return {
        icon: <Crown className="w-5 h-5 text-[#FFC83D]" />,
        accentBorder: 'border-[#FFC83D]/80',
        xpTone: 'text-[#FFC83D]',
      };
    case 'PERFECT_PRACTICE':
      return {
        icon: <Award className="w-5 h-5 text-[#20D9F5]" />,
        accentBorder: 'border-[#20D9F5]/80',
        xpTone: 'text-[#20D9F5]',
      };
    case 'SCORE_80':
      return {
        icon: <Award className="w-5 h-5 text-[#38BDF8]" />,
        accentBorder: 'border-sky-400/70',
        xpTone: 'text-[#38BDF8]',
      };
    case 'MISTAKE_CORRECTED':
      return {
        icon: <RotateCcw className="w-5 h-5 text-[#4ADE80]" />,
        accentBorder: 'border-emerald-400/70',
        xpTone: 'text-[#4ADE80]',
      };
    case 'PRACTICE_COMPLETED':
      return {
        icon: <CheckCircle2 className="w-5 h-5 text-[#20D9F5]" />,
        accentBorder: 'border-[#20D9F5]/65',
        xpTone: 'text-[#20D9F5]',
      };
    case 'FIRST_CORRECT':
    default:
      return {
        icon: <Sparkles className="w-5 h-5 text-[#FFC83D]" />,
        accentBorder: 'border-[#FFC83D]/70',
        xpTone: 'text-[#FFC83D]',
      };
  }
}

/**
 * Non-blocking XP Reward Animation & Mid-Practice Mini Level-Up Banner (Sections 13 & 14).
 * - pointer-events-none throughout so it NEVER blocks clicks, input focus, timers, or keyboard shortcuts.
 * - Auto-dismisses cleanly; never requires student to click close.
 * - Strictly respects reducedMotion and avoids continuous blinking.
 */
export const XPRewardToast: React.FC<XPRewardToastProps> = ({ reducedMotion = false }) => {
  const config = useGameConfig();
  const { toasts, miniLevelUpBanner } = useGameNotifications();

  if (!config.enableGamification) return null;

  const visibleToasts = config.enableXP && config.enableXPAnimation ? toasts : [];
  const visibleMiniBanner =
    config.enableLevelSystem && config.enableLevelUpAnimation ? miniLevelUpBanner : null;

  if (visibleToasts.length === 0 && !visibleMiniBanner) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      aria-label="Thông báo thưởng kinh nghiệm XP"
      className="fixed top-16 right-3 sm:top-auto sm:bottom-4 sm:right-4 z-40 flex flex-col gap-2.5 w-[min(86vw,340px)] sm:w-[min(92vw,360px)] pointer-events-none select-none"
    >
      {/* Non-blocking Mini Level-Up Notification during Practice (Section 14) */}
      {visibleMiniBanner && (
        <div
          role="status"
          className={`flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-[#101C3D] via-[#1B2F6B] to-[#101C3D] text-white border-2 border-[#FFC83D] shadow-[0_10px_28px_rgba(255,200,61,0.28)] ${
            reducedMotion ? '' : 'animate-pop-in'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#FFF0A6] to-[#F59E0B] text-[#101C3D] inline-flex items-center justify-center shrink-0 shadow-sm">
            <Shield className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-game-display text-xs font-extrabold text-[#FFC83D] tracking-wide uppercase">
              Thăng cấp! Level {visibleMiniBanner.newLevel}
            </p>
            <p className="text-xs sm:text-sm font-bold text-white truncate">
              {visibleMiniBanner.newTitle}
            </p>
            <p className="text-[11px] text-sky-200 mt-0.5">
              Tiếp tục làm bài — vinh danh đầy đủ khi hoàn thành!
            </p>
          </div>
        </div>
      )}

      {/* Floating XP Reward Toasts (Section 13) */}
      {visibleToasts.map((toast) => {
        const visual = getRewardVisual(toast.rewardType);
        return (
          <div
            key={toast.id}
            role="status"
            className={`relative overflow-hidden flex items-start gap-3 px-4 py-3 rounded-2xl bg-[#101C3D]/95 text-white border-2 ${visual.accentBorder} shadow-[0_10px_24px_rgba(16,28,61,0.35)] backdrop-blur-xs ${
              reducedMotion ? '' : 'animate-pop-in'
            }`}
          >
            {/* Subtle Golden Energy Accent Bar */}
            <div
              aria-hidden="true"
              className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#FFC83D] to-[#20D9F5]"
            />

            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 inline-flex items-center justify-center shrink-0 mt-0.5">
              {visual.icon}
            </div>
            <div className="min-w-0 flex-1">
              <p
                className={`font-game-display text-base font-extrabold font-mono tabular-nums leading-tight ${visual.xpTone}`}
              >
                +{toast.xpAmount} XP
              </p>
              <p className="text-xs sm:text-sm text-slate-100 leading-snug mt-0.5">
                {toast.reason}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
