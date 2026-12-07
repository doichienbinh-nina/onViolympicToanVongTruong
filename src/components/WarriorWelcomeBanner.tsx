import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  AVATAR_CATALOG,
  AvatarId,
  getProfileDisplayLabel,
  levelService,
  OUTFIT_CATALOG,
  StorageStatusInfo,
  WarriorProfileData,
} from '../game';
import { AvatarPortrait } from './GameAssets';

interface WarriorWelcomeBannerProps {
  profile: WarriorProfileData;
  isFirstVisit: boolean;
  showBackupReminder: boolean;
  backupReminderReason: string;
  storageStatus: StorageStatusInfo;
  hasResumeSession: boolean;
  onSelectIntroAvatar: (avatarId: AvatarId, nickname: string) => void;
  onDismissIntro: () => void;
  onOpenProfileHub: (tab?: 'profile' | 'quests' | 'switcher' | 'passport') => void;
  onQuickBackupPassport: () => void;
  onDismissBackupReminder: () => void;
  onContinueJourney: () => void;
}

function formatShortTime(iso: string | null): string {
  if (!iso) return 'Chưa sao lưu';
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export const WarriorWelcomeBanner: React.FC<WarriorWelcomeBannerProps> = ({
  profile,
  isFirstVisit,
  showBackupReminder,
  backupReminderReason,
  storageStatus,
  hasResumeSession,
  onSelectIntroAvatar,
  onDismissIntro,
  onOpenProfileHub,
  onQuickBackupPassport,
  onDismissBackupReminder,
  onContinueJourney,
}) => {
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarId>(profile.avatarId);
  const [nicknameInput, setNicknameInput] = useState(profile.nickname);

  const levelInfo = levelService.getLevelProgress(profile.xp);
  const outfit =
    OUTFIT_CATALOG.find((o) => o.id === profile.equippedOutfitId) ?? OUTFIT_CATALOG[0];
  const displayName = getProfileDisplayLabel(profile);

  const saveStatusText =
    storageStatus.saveState === 'saving'
      ? 'Đang lưu tiến độ...'
      : storageStatus.saveState === 'error'
        ? 'Lưu dữ liệu thất bại'
        : storageStatus.saveState === 'unavailable'
          ? 'Bộ nhớ cục bộ không khả dụng'
          : 'Đã lưu trên thiết bị';

  const saveStatusColor =
    storageStatus.saveState === 'error' || storageStatus.saveState === 'unavailable'
      ? 'text-rose-700'
      : storageStatus.saveState === 'saving'
        ? 'text-amber-700'
        : 'text-emerald-700';

  return (
    <div className="space-y-4">
      {/* Storage Error / Unavailable Alert (Honest reporting — never pretends data is saved) */}
      {(storageStatus.saveState === 'error' || storageStatus.saveState === 'unavailable') &&
        storageStatus.errorMessage && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-rose-900"
          >
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold">Cảnh báo lưu trữ cục bộ</p>
                <p className="text-rose-800 mt-0.5">{storageStatus.errorMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onQuickBackupPassport}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Sao lưu Hộ chiếu ngay</span>
            </button>
          </div>
        )}

      {/* Non-blocking First-Visit Welcome & Character Picker (Can skip immediately and learn right away) */}
      {isFirstVisit ? (
        <section className="rounded-3xl bg-white border border-sky-200/90 shadow-sm p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <p className="text-xs font-bold text-[#2563EB]">
                Chào mừng Chiến binh mới · Học tự do không cần tạo tài khoản
              </p>
              <h2 className="font-game-display text-xl sm:text-2xl font-extrabold text-[#101C3D] mt-1">
                Chọn nhân vật đồng hành của con ({profile.displayName})
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Hồ sơ học tập được tạo tự động và lưu trực tiếp trên thiết bị này. Con có thể chọn
                nhân vật ngay hoặc bỏ qua để vào học luôn.
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissIntro}
              className="self-start lg:self-center inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Bỏ qua &amp; học ngay</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5">
            {AVATAR_CATALOG.map((av) => {
              const active = selectedAvatar === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setSelectedAvatar(av.id)}
                  className={`text-left rounded-2xl p-3 border transition-all cursor-pointer flex flex-col items-center text-center ${
                    active
                      ? 'border-[#2563EB] bg-sky-50/70 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-sky-300'
                  }`}
                >
                  <AvatarPortrait
                    avatarId={av.id}
                    alt={av.name}
                    className="w-16 h-16 sm:w-20 sm:h-20"
                    ringClass={active ? 'ring-[#2563EB]' : 'ring-slate-200'}
                  />
                  <p className="font-bold text-xs sm:text-sm text-[#101C3D] mt-2.5 leading-tight">
                    {av.name}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{av.role}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex-1 max-w-md">
              <label
                htmlFor="welcome-nickname-input"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Biệt danh vui (không bắt buộc — không cần nhập họ tên thật)
              </label>
              <input
                id="welcome-nickname-input"
                type="text"
                maxLength={24}
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                placeholder={`Mặc định: ${profile.displayName}`}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-[#101C3D] focus:outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-2.5 sm:pt-5">
              <button
                type="button"
                onClick={() => onSelectIntroAvatar(selectedAvatar, nicknameInput)}
                className="btn-game btn-game-royal inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold whitespace-nowrap cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Lưu nhân vật &amp; Khám phá</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* Returning Warrior Compact Welcome-Back Strip */
        <section className="rounded-2xl bg-white border border-sky-200/80 px-4 py-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => onOpenProfileHub('profile')}
              className="shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] rounded-2xl"
              title="Mở Hồ sơ Chiến binh"
            >
              <AvatarPortrait
                avatarId={profile.avatarId}
                alt={displayName}
                className="w-12 h-12 sm:w-14 sm:h-14"
                ringClass={outfit.ringClass}
              />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-game-display font-extrabold text-base sm:text-lg text-[#101C3D] truncate">
                  Chào mừng trở lại, {displayName}
                </span>
                <span className="text-xs text-slate-400" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs font-bold text-[#2563EB] whitespace-nowrap">
                  Level {levelInfo.level} — {levelInfo.rankTitle}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 font-mono tabular-nums">
                <span>
                  <strong className="text-[#101C3D]">
                    {profile.xp.toLocaleString('vi-VN')}
                  </strong>{' '}
                  XP
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-sans font-semibold text-[#2563EB]">
                  {levelInfo.isMaxLevel
                    ? 'MAX LEVEL'
                    : `Còn ${levelInfo.xpNeededForNext.toLocaleString('vi-VN')} XP lên Lv.${levelInfo.nextLevel}`}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className={`font-sans font-semibold ${saveStatusColor}`}>
                  {saveStatusText}
                </span>
                <span aria-hidden="true" className="text-slate-300 hidden sm:inline">
                  ·
                </span>
                <span className="font-sans text-slate-500 hidden sm:inline">
                  Sao lưu gần nhất: {formatShortTime(profile.lastBackupAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasResumeSession && (
              <button
                type="button"
                onClick={onContinueJourney}
                className="btn-game btn-game-gold inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tiếp tục hành trình</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenProfileHub('switcher')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 whitespace-nowrap cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Chuyển đổi Chiến binh</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenProfileHub('passport')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>Hộ chiếu Chiến binh</span>
            </button>
          </div>
        </section>
      )}

      {/* Gentle Backup Reminder (Section 10 — NEVER shown while taking an exam/practice session) */}
      {showBackupReminder && !isFirstVisit && (
        <div className="rounded-2xl bg-amber-50/90 border border-amber-200 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm text-amber-950">
            <p className="font-bold">{backupReminderReason}</p>
            <p className="text-amber-900 mt-0.5 text-xs sm:text-sm">
              Thành tích của con đang được lưu trên thiết bị này. Hãy sao lưu Hộ chiếu Chiến binh để
              có thể khôi phục khi đổi thiết bị hoặc xóa dữ liệu trình duyệt.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onQuickBackupPassport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Sao lưu Hộ chiếu</span>
            </button>
            <button
              type="button"
              onClick={onDismissBackupReminder}
              aria-label="Đóng lời nhắc sao lưu"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-amber-800 hover:bg-amber-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
