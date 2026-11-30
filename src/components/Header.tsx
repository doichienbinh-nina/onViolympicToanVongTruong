import React from 'react';
import { Lock, Menu, ShieldCheck, X } from 'lucide-react';

export type ActiveRoute = 'home' | 'exams' | 'topics' | 'admin' | 'play';

interface HeaderProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  onQuickStart: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  isOwner?: boolean;
}

const NAV_ITEMS: Array<{ id: ActiveRoute; label: string }> = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'exams', label: 'Bộ đề thi' },
  { id: 'topics', label: 'Chuyên đề' },
  { id: 'admin', label: 'Quản trị' },
];

export const Header: React.FC<HeaderProps> = ({
  activeRoute,
  onNavigate,
  onQuickStart,
  mobileMenuOpen,
  onToggleMobileMenu,
  isOwner = false,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
        >
          Violympic Toán 4
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeRoute === item.id || (activeRoute === 'play' && item.id === 'exams');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded ${
                  isActive
                    ? 'text-blue-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.id === 'admin' &&
                  (isOwner ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                  ))}
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[19px] h-[2.5px] bg-blue-600 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onQuickStart}
            className="btn-tactile px-4 py-2 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 border-b-2 border-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Vào thi ngay
          </button>

          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Đóng mục lục' : 'Mở mục lục'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile inline nav bar inside collapsible panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex items-center justify-between gap-2 overflow-x-auto">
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
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.id === 'admin' &&
                  (isOwner ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                  ))}
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
