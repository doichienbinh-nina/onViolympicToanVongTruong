import React from 'react';
import {
  Lock,
  Menu,
  ShieldCheck,
  Star,
  Volume2,
  VolumeX,
  X,
  ListTree,
  Swords,
} from 'lucide-react';
import { AvatarPortrait, WarriorCrestSvg } from './GameAssets';
import { AvatarId, useLevel } from '../game';

export type ActiveRoute =
  | 'home'
  | 'exams'
  | 'topics'
  | 'valley'
  | 'hall'
  | 'profile'
  | 'admin'
  | 'play';

interface HeaderProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  onQuickStart: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onOpenToc: () => void;
  totalStars: number;
  wrongCount: number;
  warriorAvatarId?: AvatarId;
  warriorLabel?: string;
  warriorLevel?: number;
  muted: boolean;
  onToggleMute: () => void;
  isOwner?: boolean;
}

const NAV_ITEMS: Array<{ id: ActiveRoute; label: string }> = [
  { id: 'home', label: 'Thế giới' },
  { id: 'exams', label: 'Bộ đề' },
  { id: 'topics', label: 'Chuyên đề' },
  { id: 'valley', label: 'Rèn luyện' },
  { id: 'hall', label: 'Vinh danh' },
  { id: 'admin', label: 'Quản trị' },
];

export const Header: React.FC<HeaderProps> = ({
  activeRoute,
  onNavigate,
  onQuickStart,
  mobileMenuOpen,
  onToggleMobileMenu,
  onOpenToc,
  totalStars,
  wrongCount,
  warriorAvatarId = 'astro-knight',
  warriorLabel = 'Chiến binh',
  warriorLevel = 1,
  muted,
  onToggleMute,
  isOwner = false,
}) => {
  const liveLevelProgress = useLevel();
  const displayLevel = liveLevelProgress?.level ?? warriorLevel;
  // Strictly separate Admin aesthetic (clean enterprise light) from Student Game HUD (Deep Navy)
  const isAdminView = activeRoute === 'admin';

  return (
    <header
      className={`sticky top-0 z-40 transition-colors ${
        isAdminView
          ? 'bg-white/95 backdrop-blur-sm border-b border-slate-200 text-slate-900'
          : 'bg-[#101C3D]/95 backdrop-blur-md border-b border-[#20D9F5]/20 text-white shadow-sm'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#20D9F5] rounded-lg"
        >
          <WarriorCrestSvg className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
          <span
            className={`font-game-display text-lg sm:text-xl font-extrabold tracking-tight ${
              isAdminView ? 'text-slate-900' : 'text-white'
            }`}
          >
            Violympic Toán 4
          </span>
        </button>

        {/* Zone 2: Single-line Navigation Links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-semibold"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeRoute === item.id || (activeRoute === 'play' && item.id === 'exams');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#20D9F5] rounded ${
                  isAdminView
                    ? isActive
                      ? 'text-blue-700'
                      : 'text-slate-600 hover:text-slate-900'
                    : isActive
                      ? 'text-[#FFC83D]'
                      : 'text-slate-200 hover:text-white'
                }`}
              >
                {item.id === 'admin' &&
                  (isOwner ? (
                    <ShieldCheck
                      className={`w-3.5 h-3.5 ${isAdminView ? 'text-emerald-600' : 'text-[#22C55E]'}`}
                    />
                  ) : (
                    <Lock className="w-3.5 h-3.5 opacity-70" />
                  ))}
                <span>
                  {item.label}
                  {item.id === 'valley' && wrongCount > 0 ? ` (${wrongCount})` : ''}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-[17px] h-[3px] rounded-full ${
                      isAdminView ? 'bg-blue-600' : 'bg-[#FFC83D]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Real HUD Controls & Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Active Local Warrior Profile shortcut (Avatar + Level) */}
          {!isAdminView && (
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              title={`Hồ sơ Chiến binh: ${warriorLabel} (Level ${displayLevel}) — Nhấn để đổi nhân vật, chuyển Chiến binh hoặc sao lưu Hộ chiếu`}
              className={`inline-flex items-center gap-2 pl-1.5 pr-2.5 h-10 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeRoute === 'profile'
                  ? 'bg-[#2563EB]/30 border-[#20D9F5] text-white'
                  : 'bg-white/10 hover:bg-white/15 border-white/15 text-slate-100'
              }`}
            >
              <AvatarPortrait
                avatarId={warriorAvatarId}
                alt={warriorLabel}
                className="w-7 h-7 rounded-lg"
                ringClass="ring-[#20D9F5]/80"
              />
              <span className="hidden lg:inline max-w-[92px] truncate">{warriorLabel}</span>
              <span className="font-mono tabular-nums text-[#20D9F5]">Lv.{displayLevel}</span>
            </button>
          )}

          {/* Real earned stars counter (navigates to Hall of Fame) */}
          {!isAdminView && (
            <button
              type="button"
              onClick={() => onNavigate('hall')}
              title="Xem Đại sảnh Vinh danh"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 h-10 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-[#FFC83D] font-mono tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Star className="w-4 h-4 fill-[#FFC83D] text-[#FFC83D]" />
              <span>{totalStars}</span>
            </button>
          )}

          {/* Quick-Jump Table of Contents Drawer trigger (desktop/tablet; also available in mobile menu) */}
          {activeRoute !== 'play' && !isAdminView && (
            <button
              type="button"
              onClick={onOpenToc}
              aria-label="Mở mục lục nhanh bộ đề và chuyên đề"
              title="Mục lục nhanh bộ đề & chuyên đề"
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 transition-colors cursor-pointer shrink-0"
            >
              <ListTree className="w-4 h-4 text-[#20D9F5]" />
            </button>
          )}

          {/* Sound toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Bật âm thanh trò chơi' : 'Tắt âm thanh trò chơi'}
            title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors cursor-pointer shrink-0 ${
              isAdminView
                ? 'border-slate-200 text-slate-700 hover:bg-slate-100'
                : 'bg-white/10 hover:bg-white/15 border-white/15 text-slate-100'
            }`}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 opacity-70" />
            ) : (
              <Volume2 className={`w-4 h-4 ${isAdminView ? 'text-blue-600' : 'text-[#20D9F5]'}`} />
            )}
          </button>

          {/* Primary Action */}
          <button
            type="button"
            onClick={onQuickStart}
            className={`btn-game inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-extrabold rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC83D] ${
              isAdminView ? 'btn-game-royal' : 'btn-game-gold'
            }`}
          >
            <Swords className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Vào thi ngay</span>
            <span className="sm:hidden">Thi ngay</span>
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Đóng thanh điều hướng' : 'Mở thanh điều hướng'}
            aria-expanded={mobileMenuOpen}
            className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl transition-colors cursor-pointer shrink-0 ${
              isAdminView
                ? 'text-slate-700 hover:bg-slate-100'
                : 'text-white bg-white/10 hover:bg-white/15'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile collapsible navigation strip */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden border-t px-3 py-2.5 flex items-center gap-1.5 overflow-x-auto ${
            isAdminView
              ? 'border-slate-200 bg-white'
              : 'border-white/10 bg-[#15244E]'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  onToggleMobileMenu();
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-sm font-bold rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isAdminView
                    ? isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-100'
                    : isActive
                      ? 'bg-[#FFC83D] text-[#101C3D]'
                      : 'text-slate-100 hover:bg-white/10'
                }`}
              >
                {item.id === 'admin' &&
                  (isOwner ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 opacity-70" />
                  ))}
                {item.label}
              </button>
            );
          })}
          {activeRoute !== 'play' && !isAdminView && (
            <button
              type="button"
              onClick={() => {
                onToggleMobileMenu();
                onOpenToc();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-sm font-bold rounded-xl whitespace-nowrap shrink-0 text-[#20D9F5] bg-white/10 hover:bg-white/15 transition-colors cursor-pointer"
            >
              <ListTree className="w-4 h-4" />
              <span>Mục lục đề</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
