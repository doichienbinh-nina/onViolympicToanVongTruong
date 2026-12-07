import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Database,
  Download,
  FileJson,
  HardDrive,
  History,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ExamSet, Question } from '../types/quiz';
import { TOPICS } from '../data/defaultBank';
import {
  AVATAR_CATALOG,
  AvatarId,
  formatBytesCompact,
  getProfileDisplayLabel,
  getVietnamDateKey,
  getVietnamWeekKey,
  levelService,
  LocalPreferences,
  PassportValidationResult,
  RewardTransactionRecord,
  StorageStatusInfo,
  useGameConfig,
  WarriorProfileData,
} from '../game';
import { AvatarPortrait, EnergyCrystalSvg } from './GameAssets';

export type WarriorHubTab = 'profile' | 'quests' | 'switcher' | 'passport';

interface WarriorProfileHubProps {
  initialTab?: WarriorHubTab;
  activeProfile: WarriorProfileData;
  allProfiles: WarriorProfileData[];
  transactions: RewardTransactionRecord[];
  storageStatus: StorageStatusInfo;
  preferences: LocalPreferences;
  allQuestions: Question[];
  examSets: ExamSet[];
  onUpdateIdentity: (
    profileId: string,
    updates: { nickname?: string; avatarId?: AvatarId }
  ) => Promise<void>;
  onSwitchProfile: (profileId: string) => Promise<void>;
  onCreateProfile: (options: { nickname: string; avatarId: AvatarId }) => Promise<void>;
  onDeleteProfile: (profileId: string) => Promise<void>;
  onExportPassport: (profileId: string) => Promise<string | null>;
  onInspectPassportFile: (rawText: string, fileSize: number) => Promise<PassportValidationResult>;
  onConfirmRestorePassport: (
    validation: PassportValidationResult,
    confirmOverwrite: boolean
  ) => Promise<{ restored: boolean; message: string }>;
  onRequestPersistentStorage: () => Promise<boolean>;
  onRefreshStorageEstimate: () => Promise<void>;
  onUpdatePreferences: (partial: Partial<LocalPreferences>) => void;
}

type CoreTabId = 'profile' | 'switcher' | 'passport';

function normalizeTab(t: WarriorHubTab): CoreTabId {
  if (t === 'switcher' || t === 'passport') return t;
  return 'profile';
}

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return 'Chưa có';
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

function formatPercentVi(pct: number): string {
  return Number.isInteger(pct)
    ? `${pct}%`
    : `${pct.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%`;
}

function getRewardTypeLabel(tx: RewardTransactionRecord): string {
  switch (tx.type) {
    case 'FIRST_CORRECT':
    case 'answer_correct':
      return 'Đúng lần đầu';
    case 'MISTAKE_CORRECTED':
    case 'wrong_fix':
      return 'Sửa đúng câu sai';
    case 'PRACTICE_COMPLETED':
    case 'exam_complete':
      return 'Hoàn thành luyện tập';
    case 'SCORE_80':
      return 'Đạt từ 80%';
    case 'PERFECT_PRACTICE':
      return '100% luyện tập';
    case 'PERFECT_EXAM':
      return '100% bài thi thử';
    case 'migration':
      return 'Di chuyển tiến độ cũ';
    default:
      return 'Ghi nhận XP';
  }
}

function getRewardTypeIcon(tx: RewardTransactionRecord): React.ReactNode {
  switch (tx.type) {
    case 'FIRST_CORRECT':
    case 'answer_correct':
      return <Sparkles className="w-4 h-4 text-[#E59A00]" />;
    case 'MISTAKE_CORRECTED':
    case 'wrong_fix':
      return <RotateCcw className="w-4 h-4 text-emerald-600" />;
    case 'PRACTICE_COMPLETED':
    case 'exam_complete':
      return <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />;
    case 'SCORE_80':
      return <Award className="w-4 h-4 text-sky-600" />;
    case 'PERFECT_PRACTICE':
      return <Trophy className="w-4 h-4 text-violet-600" />;
    case 'PERFECT_EXAM':
      return <Crown className="w-4 h-4 text-[#D97706]" />;
    default:
      return <History className="w-4 h-4 text-slate-500" />;
  }
}

function resolveTransactionContentLabel(
  tx: RewardTransactionRecord,
  examTitleMap: Map<string, string>
): string | null {
  if (tx.contentTitle?.trim()) return tx.contentTitle.trim();
  const cid = tx.contentId?.trim();
  if (!cid) return null;
  const matchedExam = examTitleMap.get(cid);
  if (matchedExam) return matchedExam;
  if (cid === 'wrong-bank-review') return 'Thung lũng Rèn luyện · Sửa câu sai';
  if (cid === 'climb-challenge') return 'Leo Núi Trí Tuệ Violympic';
  if (cid.startsWith('topic-')) {
    const topicId = cid.slice('topic-'.length);
    const topic = TOPICS.find((t) => t.id === topicId);
    if (topic) return `Chuyên đề: ${topic.shortName}`;
  }
  return null;
}

type JourneyFilterRange = 'today' | 'week' | 'all';
const JOURNEY_PAGE_SIZE = 10;

export const WarriorProfileHub: React.FC<WarriorProfileHubProps> = ({
  initialTab = 'profile',
  activeProfile,
  allProfiles,
  transactions,
  storageStatus,
  preferences,
  examSets,
  onUpdateIdentity,
  onSwitchProfile,
  onCreateProfile,
  onDeleteProfile,
  onExportPassport,
  onInspectPassportFile,
  onConfirmRestorePassport,
  onRequestPersistentStorage,
  onRefreshStorageEstimate,
  onUpdatePreferences,
}) => {
  const gameConfig = useGameConfig();
  const [tab, setTab] = useState<CoreTabId>(() => normalizeTab(initialTab));
  const [nicknameDraft, setNicknameDraft] = useState(activeProfile.nickname);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Journey Log filter & pagination (Section 16)
  const [journeyFilter, setJourneyFilter] = useState<JourneyFilterRange>('all');
  const [visibleJourneyCount, setVisibleJourneyCount] = useState<number>(JOURNEY_PAGE_SIZE);

  // Create new profile form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newNickname, setNewNickname] = useState('');
  const [newAvatarId, setNewAvatarId] = useState<AvatarId>('star-mage');

  // Delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Passport restore inspection state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingValidation, setPendingValidation] = useState<PassportValidationResult | null>(null);
  const [restoreFileName, setRestoreFileName] = useState<string>('');
  const [restoreBusy, setRestoreBusy] = useState(false);

  useEffect(() => {
    setTab(normalizeTab(initialTab));
  }, [initialTab]);

  useEffect(() => {
    setNicknameDraft(activeProfile.nickname);
  }, [activeProfile.profileId, activeProfile.nickname]);

  useEffect(() => {
    setVisibleJourneyCount(JOURNEY_PAGE_SIZE);
  }, [journeyFilter, activeProfile.profileId]);

  const levelInfo = useMemo(
    () => levelService.getLevelProgress(activeProfile.xp, gameConfig.levelDefinitions),
    [activeProfile.xp, gameConfig.levelDefinitions]
  );
  const levelTable = useMemo(
    () => levelService.getLevelTable(gameConfig.levelDefinitions),
    [gameConfig.levelDefinitions]
  );
  const displayName = getProfileDisplayLabel(activeProfile);

  const examTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const exam of examSets) {
      map.set(exam.id, exam.title || exam.code);
    }
    return map;
  }, [examSets]);

  const xpTransactions = useMemo(
    () =>
      transactions
        .filter((tx) => tx.xpDelta !== 0)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [transactions]
  );

  const filteredXpTransactions = useMemo(() => {
    if (journeyFilter === 'all') return xpTransactions;
    const now = new Date();
    if (journeyFilter === 'today') {
      const todayKey = getVietnamDateKey(now);
      return xpTransactions.filter((tx) => {
        const dt = new Date(tx.createdAt);
        return !Number.isNaN(dt.getTime()) && getVietnamDateKey(dt) === todayKey;
      });
    }
    const weekKey = getVietnamWeekKey(now);
    return xpTransactions.filter((tx) => {
      const dt = new Date(tx.createdAt);
      return !Number.isNaN(dt.getTime()) && getVietnamWeekKey(dt) === weekKey;
    });
  }, [journeyFilter, xpTransactions]);

  const visibleXpTransactions = useMemo(
    () => filteredXpTransactions.slice(0, visibleJourneyCount),
    [filteredXpTransactions, visibleJourneyCount]
  );
  const remainingJourneyCount = Math.max(
    0,
    filteredXpTransactions.length - visibleXpTransactions.length
  );

  const handleSaveNickname = async () => {
    await onUpdateIdentity(activeProfile.profileId, { nickname: nicknameDraft });
    setNotice({ kind: 'ok', text: 'Đã lưu biệt danh Chiến binh trên thiết bị.' });
  };

  const handleSelectAvatar = async (avatarId: AvatarId) => {
    await onUpdateIdentity(activeProfile.profileId, { avatarId });
    setNotice({ kind: 'ok', text: 'Đã cập nhật nhân vật đại diện.' });
  };

  const handleExportClick = async (profileId: string) => {
    const filename = await onExportPassport(profileId);
    if (filename) {
      setNotice({
        kind: 'ok',
        text: `Đã tải xuống Hộ chiếu Chiến binh (${filename}). Hãy cất giữ tệp này cẩn thận nhé!`,
      });
    } else {
      setNotice({ kind: 'err', text: 'Không thể xuất Hộ chiếu Chiến binh lúc này.' });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRestoreFileName(file.name);
    setRestoreBusy(true);
    setNotice(null);
    try {
      const text = await file.text();
      const result = await onInspectPassportFile(text, file.size);
      setPendingValidation(result);
    } catch {
      setNotice({ kind: 'err', text: 'Không thể đọc tệp đã chọn.' });
    } finally {
      setRestoreBusy(false);
      e.target.value = '';
    }
  };

  const handleConfirmRestore = async (confirmOverwrite: boolean) => {
    if (!pendingValidation) return;
    setRestoreBusy(true);
    try {
      const res = await onConfirmRestorePassport(pendingValidation, confirmOverwrite);
      setNotice({ kind: res.restored ? 'ok' : 'err', text: res.message });
      if (res.restored) {
        setPendingValidation(null);
        setRestoreFileName('');
      }
    } finally {
      setRestoreBusy(false);
    }
  };

  const handleCreateWarrior = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreateProfile({ nickname: newNickname, avatarId: newAvatarId });
    setNewNickname('');
    setShowCreateForm(false);
    setNotice({ kind: 'ok', text: 'Đã tạo Chiến binh mới và chuyển sang hồ sơ mới.' });
  };

  const handlePersistRequest = async () => {
    const granted = await onRequestPersistentStorage();
    await onRefreshStorageEstimate();
    setNotice({
      kind: granted ? 'ok' : 'err',
      text: granted
        ? 'Trình duyệt đã bật chế độ lưu trữ bền vững (vẫn nên sao lưu Hộ chiếu định kỳ).'
        : 'Trình duyệt chưa cấp quyền lưu trữ bền vững. Hãy sao lưu Hộ chiếu Chiến binh để giữ an toàn.',
    });
  };

  const saveStateLabel =
    storageStatus.saveState === 'saving'
      ? 'Đang lưu tiến độ...'
      : storageStatus.saveState === 'error'
        ? 'Lưu dữ liệu thất bại'
        : storageStatus.saveState === 'unavailable'
          ? 'Lưu tạm trên trình duyệt'
          : 'Đã lưu trên thiết bị';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top RPG Warrior Profile Hero Banner (Section 15 Core) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#101C3D] via-[#172B5E] to-[#1D3E8A] border-2 border-[#20D9F5]/30 text-white p-5 sm:p-7 shadow-[0_14px_34px_rgba(16,28,61,0.28)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 w-60 h-60 rounded-full bg-[#20D9F5]/12 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-1/3 w-72 h-40 rounded-full bg-[#8B5CF6]/15 blur-2xl"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0 flex-1">
            {/* 3D Framed Avatar + Golden Level Crest */}
            <div className="relative shrink-0">
              <div className="p-1 rounded-3xl bg-gradient-to-br from-[#FFC83D] via-[#20D9F5] to-[#8B5CF6] shadow-[0_8px_20px_rgba(0,0,0,0.35)]">
                <AvatarPortrait
                  avatarId={activeProfile.avatarId}
                  alt={displayName}
                  className="w-20 h-20 sm:w-24 sm:h-24"
                  ringClass="ring-2 ring-[#101C3D]"
                />
              </div>
              <div
                className="absolute -bottom-2 -right-2 min-w-[34px] h-[34px] px-1.5 rounded-xl bg-gradient-to-b from-[#FFE074] to-[#E59A00] border-2 border-[#101C3D] text-[#101C3D] font-game-display font-extrabold text-sm flex items-center justify-center shadow-md tabular-nums"
                title={`Level ${levelInfo.level}`}
              >
                {levelInfo.level}
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#20D9F5]">
                Hồ sơ Chiến binh · Lưu trực tiếp trên thiết bị · Không yêu cầu tài khoản
              </p>
              <h1 className="font-game-display text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 truncate">
                {displayName}
              </h1>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-sky-100">
                <span className="font-game-display font-extrabold text-[#FFC83D] tracking-wide">
                  LEVEL {levelInfo.level} – {levelInfo.rankTitle}
                </span>
                {levelInfo.isMaxLevel && (
                  <>
                    <span aria-hidden="true" className="text-white/30">
                      ·
                    </span>
                    <span className="font-extrabold text-[#FFE074]">MAX LEVEL</span>
                  </>
                )}
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="font-mono tabular-nums font-bold text-white">
                  {activeProfile.xp.toLocaleString('vi-VN')} XP
                </span>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span
                  className={`font-semibold ${
                    storageStatus.saveState === 'error' ||
                    storageStatus.saveState === 'unavailable'
                      ? 'text-[#FFE8A3]'
                      : 'text-emerald-200'
                  }`}
                >
                  {saveStateLabel}
                </span>
              </div>

              {/* Exact Golden XP Progress Bar (Section 11.3 & 15) */}
              <div className="mt-3.5 max-w-lg">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sky-100 font-mono tabular-nums mb-1.5">
                  <span className="font-sans font-semibold text-sky-200">
                    {levelInfo.isMaxLevel
                      ? 'Đã đạt cấp độ tối đa · Tiếp tục tích lũy XP!'
                      : `Mục tiêu tiếp theo: Level ${levelInfo.nextLevel} (còn ${levelInfo.xpNeededForNext.toLocaleString('vi-VN')} XP)`}
                  </span>
                  <span className="font-extrabold text-[#FFC83D]">
                    {levelInfo.isMaxLevel
                      ? `${activeProfile.xp.toLocaleString('vi-VN')} XP · MAX LEVEL`
                      : `${activeProfile.xp.toLocaleString('vi-VN')} / ${levelInfo.nextLevelXp?.toLocaleString('vi-VN')} XP (${formatPercentVi(levelInfo.progressPercent)})`}
                  </span>
                </div>
                <div
                  className="relative h-3.5 rounded-full bg-[#091229] border border-[#20D9F5]/30 overflow-hidden shadow-inner"
                  role="progressbar"
                  aria-valuenow={levelInfo.progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Thanh tiến độ XP"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#20D9F5] via-[#FFC83D] to-[#FFA800] transition-all duration-500 ease-out"
                    style={{ width: `${Math.max(levelInfo.progressPercent, levelInfo.progressPercent > 0 ? 3 : 0)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleExportClick(activeProfile.profileId)}
              className="btn-game btn-game-gold inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Sao lưu Hộ chiếu</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('switcher')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 text-xs sm:text-sm font-bold text-white whitespace-nowrap cursor-pointer"
            >
              <Users className="w-4 h-4 text-[#20D9F5]" />
              <span>Chuyển đổi Chiến binh ({allProfiles.length})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Feedback Banner */}
      {notice && (
        <div
          role="status"
          className={`rounded-2xl px-4 py-3 text-sm font-semibold flex items-center justify-between gap-3 border ${
            notice.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs underline cursor-pointer shrink-0"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Segmented Navigation Tabs (Phase 2.1 Core: 3 Real Tabs) */}
      <div
        role="tablist"
        aria-label="Khu vực Hồ sơ Chiến binh"
        className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white border border-sky-200/80 overflow-x-auto"
      >
        {(
          [
            { id: 'profile', label: 'Hồ sơ Chiến binh' },
            { id: 'switcher', label: `Chuyển đổi Chiến binh (${allProfiles.length})` },
            { id: 'passport', label: 'Hộ chiếu & Lưu trữ' },
          ] as Array<{ id: CoreTabId; label: string }>
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#101C3D] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#101C3D] hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* ===================================================================
          TAB 1: HỒ SƠ CHIẾN BINH – PHIÊN BẢN CORE (SECTION 15)
         =================================================================== */}
      {tab === 'profile' && (
        <div className="space-y-6">
          {/* Core Identity Metrics & Metadata Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-sky-200/80 p-4 space-y-1">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-[#E59A00]" />
                <span>Cấp độ &amp; Danh hiệu</span>
              </p>
              <p className="font-game-display text-lg font-extrabold text-[#101C3D]">
                Level {levelInfo.level} {levelInfo.isMaxLevel ? '(MAX LEVEL)' : ''}
              </p>
              <p className="text-xs font-bold text-[#2563EB]">{levelInfo.rankTitle}</p>
            </div>

            <div className="rounded-2xl bg-white border border-sky-200/80 p-4 space-y-1">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <EnergyCrystalSvg className="w-4 h-4" />
                <span>Tổng điểm kinh nghiệm</span>
              </p>
              <p className="font-mono tabular-nums text-xl font-extrabold text-[#101C3D]">
                {activeProfile.xp.toLocaleString('vi-VN')} XP
              </p>
              <p className="text-xs text-slate-600 font-mono tabular-nums">
                {levelInfo.isMaxLevel
                  ? 'Tiến độ cấp tối đa: 100%'
                  : `Còn ${levelInfo.xpNeededForNext.toLocaleString('vi-VN')} XP lên Lv.${levelInfo.nextLevel}`}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-sky-200/80 p-4 space-y-1">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#2563EB]" />
                <span>Thời gian hồ sơ</span>
              </p>
              <p className="text-xs font-bold text-[#101C3D]">
                Tạo: {formatDateTime(activeProfile.createdAt)}
              </p>
              <p className="text-xs text-slate-600 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Cập nhật: {formatDateTime(activeProfile.updatedAt)}</span>
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-sky-200/80 p-4 space-y-1">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Database className="w-4 h-4 text-emerald-600" />
                <span>Trạng thái lưu trên thiết bị</span>
              </p>
              <p
                className={`text-sm font-extrabold ${
                  storageStatus.saveState === 'error' ||
                  storageStatus.saveState === 'unavailable'
                    ? 'text-rose-700'
                    : 'text-emerald-700'
                }`}
              >
                {saveStateLabel}
              </p>
              <p className="text-[11px] font-mono text-slate-500 truncate" title={activeProfile.profileId}>
                ID: {activeProfile.profileId}
              </p>
            </div>
          </section>

          {/* Avatar & Nickname Editor */}
          <section className="rounded-3xl bg-white border border-sky-200/80 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-game-display text-xl font-extrabold text-[#101C3D]">
                  Biệt danh &amp; Nhân vật Chiến binh
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Mã hồ sơ ẩn danh:{' '}
                  <span className="font-mono text-xs text-[#101C3D]">{activeProfile.profileId}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={24}
                  value={nicknameDraft}
                  onChange={(e) => setNicknameDraft(e.target.value)}
                  placeholder={activeProfile.displayName}
                  aria-label="Biệt danh Chiến binh"
                  className="h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#101C3D] focus:outline-none focus:border-[#2563EB] focus:bg-white w-48 sm:w-56"
                />
                <button
                  type="button"
                  onClick={handleSaveNickname}
                  className="h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  Lưu biệt danh
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
              {AVATAR_CATALOG.map((av) => {
                const selected = activeProfile.avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => handleSelectAvatar(av.id)}
                    className={`rounded-2xl p-3.5 border text-left transition-all cursor-pointer flex flex-col items-center text-center ${
                      selected
                        ? 'border-[#2563EB] bg-sky-50/70'
                        : 'border-slate-200 hover:border-sky-300 bg-white'
                    }`}
                  >
                    <AvatarPortrait
                      avatarId={av.id}
                      alt={av.name}
                      className="w-20 h-20"
                      ringClass={selected ? 'ring-[#2563EB]' : 'ring-slate-200'}
                    />
                    <p className="font-bold text-sm text-[#101C3D] mt-2.5">{av.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{av.role}</p>
                    <p className="text-[11px] font-bold mt-2 text-[#2563EB]">
                      {selected ? 'Đang sử dụng' : 'Chọn nhân vật'}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Level Ladder Roadmap & Real XP History */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Level Ladder Roadmap (Section 11 & 15) */}
            <section className="lg:col-span-5 rounded-3xl bg-white border border-sky-200/80 p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-game-display text-lg font-extrabold text-[#101C3D] flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#E59A00]" />
                  <span>Lộ trình Cấp độ Chiến binh</span>
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Tổng XP tích lũy tự động thăng cấp và không bao giờ bị trừ khi lên Level.
                </p>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {levelTable.map((entry) => {
                  const isCurrent = entry.level === levelInfo.level;
                  const isReached = activeProfile.xp >= entry.minXp;
                  return (
                    <div
                      key={entry.level}
                      className={`px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm ${
                        isCurrent
                          ? 'bg-sky-50/90 font-bold'
                          : isReached
                            ? 'bg-white'
                            : 'bg-slate-50/60 text-slate-500'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg font-mono tabular-nums font-extrabold text-xs inline-flex items-center justify-center shrink-0 ${
                            isCurrent
                              ? 'bg-[#FFC83D] text-[#101C3D]'
                              : isReached
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200/80 text-slate-500'
                          }`}
                        >
                          {entry.level}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`truncate ${
                              isCurrent
                                ? 'text-[#101C3D] font-extrabold'
                                : isReached
                                  ? 'text-[#101C3D] font-semibold'
                                  : 'text-slate-500'
                            }`}
                          >
                            {entry.title}
                          </p>
                          {isCurrent && (
                            <p className="text-[11px] font-bold text-[#2563EB]">
                              {levelInfo.isMaxLevel ? 'Cấp độ tối đa hiện tại' : 'Cấp độ hiện tại'}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-xs font-bold text-slate-600 shrink-0">
                        {entry.minXp.toLocaleString('vi-VN')} XP
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 16: NHẬT KÝ HÀNH TRÌNH (Real XP Transaction Ledger with Time Filters & Load More) */}
            <section className="lg:col-span-7 rounded-3xl bg-white border border-sky-200/80 p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-game-display text-lg font-extrabold text-[#101C3D] flex items-center gap-2 tracking-wide">
                    <History className="w-5 h-5 text-[#2563EB]" />
                    <span>NHẬT KÝ HÀNH TRÌNH</span>
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Các mốc XP thực tế mới nhất từ luyện tập, chuyên đề và thi thử (giờ Việt Nam GMT+7).
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums font-bold text-slate-500 shrink-0">
                  {filteredXpTransactions.length} / {xpTransactions.length} giao dịch
                </span>
              </div>

              {/* Time Range Filter Controls: Hôm nay / Trong tuần / Toàn bộ */}
              {xpTransactions.length > 0 && (
                <div
                  role="group"
                  aria-label="Lọc nhật ký hành trình theo thời gian"
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200/80"
                >
                  {(
                    [
                      { id: 'today', label: 'Hôm nay' },
                      { id: 'week', label: 'Trong tuần' },
                      { id: 'all', label: 'Toàn bộ' },
                    ] as Array<{ id: JourneyFilterRange; label: string }>
                  ).map((opt) => {
                    const active = journeyFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setJourneyFilter(opt.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#101C3D] text-white shadow-xs'
                            : 'text-slate-600 hover:text-[#101C3D]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {xpTransactions.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-7 text-center space-y-2">
                  <Sparkles className="w-7 h-7 text-[#E59A00] mx-auto" />
                  <p className="text-sm font-bold text-[#101C3D]">
                    Hành trình của con vừa bắt đầu. Hãy hoàn thành thử thách đầu tiên để nhận XP!
                  </p>
                </div>
              ) : filteredXpTransactions.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center space-y-2">
                  <p className="text-sm font-bold text-[#101C3D]">
                    {journeyFilter === 'today'
                      ? 'Hôm nay chưa có giao dịch XP nào.'
                      : 'Tuần này chưa có giao dịch XP nào.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setJourneyFilter('all')}
                    className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Xem toàn bộ {xpTransactions.length} giao dịch
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                    {visibleXpTransactions.map((tx) => {
                      const contentLabel = resolveTransactionContentLabel(tx, examTitleMap);
                      return (
                        <div
                          key={tx.txId}
                          className="px-4 py-3 flex items-start justify-between gap-3 text-xs sm:text-sm bg-white hover:bg-slate-50/70 transition-colors"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200/70 inline-flex items-center justify-center shrink-0 mt-0.5">
                              {getRewardTypeIcon(tx)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#101C3D] leading-snug">{tx.note}</p>
                              <p className="text-[11px] text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span className="font-semibold text-[#2563EB]">
                                  {getRewardTypeLabel(tx)}
                                </span>
                                {contentLabel && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-medium text-slate-700">{contentLabel}</span>
                                  </>
                                )}
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {formatDateTime(tx.createdAt)}
                                </span>
                              </p>
                            </div>
                          </div>
                          <span
                            className={`font-mono tabular-nums font-extrabold shrink-0 pt-0.5 ${
                              tx.xpDelta > 0 ? 'text-emerald-700' : 'text-rose-600'
                            }`}
                          >
                            {tx.xpDelta > 0 ? `+${tx.xpDelta.toLocaleString('vi-VN')}` : tx.xpDelta} XP
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {remainingJourneyCount > 0 && (
                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        onClick={() => setVisibleJourneyCount((c) => c + JOURNEY_PAGE_SIZE)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-sky-200 bg-sky-50/60 hover:bg-sky-100/70 text-[#101C3D] text-xs font-bold transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>
                          Tải thêm giao dịch (còn {remainingJourneyCount.toLocaleString('vi-VN')})
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 2: CHUYỂN ĐỔI CHIẾN BINH (MULTI-PROFILE SYSTEM — PRESERVED)
         =================================================================== */}
      {tab === 'switcher' && (
        <div className="space-y-6">
          <section className="rounded-3xl bg-white border border-sky-200/80 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-game-display text-xl font-extrabold text-[#101C3D]">
                  Chuyển đổi Chiến binh trên thiết bị này
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Nhiều anh chị em hoặc bạn học có thể dùng chung máy tính mà vẫn có XP, cấp độ và
                  lịch sử học tập tách biệt hoàn toàn.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateForm((v) => !v)}
                className="btn-game btn-game-royal inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tạo Chiến binh mới</span>
              </button>
            </div>

            {showCreateForm && (
              <form
                onSubmit={handleCreateWarrior}
                className="rounded-2xl bg-sky-50/70 border border-sky-200 p-4 sm:p-5 space-y-4"
              >
                <h3 className="font-bold text-sm text-[#101C3D]">
                  Khởi tạo Chiến binh ẩn danh mới (Level 1 · Tân binh Toán học · 0 XP)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {AVATAR_CATALOG.map((av) => {
                    const active = newAvatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setNewAvatarId(av.id)}
                        className={`rounded-xl p-2.5 border flex flex-col items-center text-center cursor-pointer ${
                          active
                            ? 'border-[#2563EB] bg-white shadow-sm'
                            : 'border-slate-200 bg-white/70 hover:border-sky-300'
                        }`}
                      >
                        <AvatarPortrait
                          avatarId={av.id}
                          alt={av.name}
                          className="w-14 h-14"
                          ringClass={active ? 'ring-[#2563EB]' : 'ring-slate-200'}
                        />
                        <span className="text-xs font-bold text-[#101C3D] mt-1.5">{av.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    type="text"
                    maxLength={24}
                    value={newNickname}
                    onChange={(e) => setNewNickname(e.target.value)}
                    placeholder="Biệt danh vui (không bắt buộc — bỏ trống sẽ tự đặt mã ngẫu nhiên)"
                    className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-[#101C3D] focus:outline-none focus:border-[#2563EB]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
                    >
                      Tạo &amp; Chuyển ngay
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="h-10 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs sm:text-sm font-semibold cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allProfiles.map((prof) => {
                const isActive = prof.profileId === activeProfile.profileId;
                const profLevel = levelService.getLevelProgress(prof.xp);
                const profLabel = getProfileDisplayLabel(prof);
                const isConfirmingDelete = confirmDeleteId === prof.profileId;
                return (
                  <div
                    key={prof.profileId}
                    className={`rounded-2xl p-4 border flex flex-col justify-between gap-4 ${
                      isActive ? 'border-[#2563EB] bg-sky-50/40' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <AvatarPortrait
                        avatarId={prof.avatarId}
                        alt={profLabel}
                        className="w-14 h-14"
                        ringClass={isActive ? 'ring-[#2563EB]' : 'ring-slate-200'}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-game-display font-extrabold text-base text-[#101C3D] truncate">
                            {profLabel}
                          </p>
                          {isActive && (
                            <span className="text-xs font-bold text-[#2563EB] whitespace-nowrap">
                              Đang hoạt động
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-700 mt-0.5 font-semibold">
                          Level {profLevel.level} – {profLevel.rankTitle}
                          {profLevel.isMaxLevel ? ' (MAX)' : ''}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5 font-mono tabular-nums">
                          {prof.xp.toLocaleString('vi-VN')} XP · {prof.progress.totalStars} sao
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Cập nhật: {formatDateTime(prof.updatedAt)}
                        </p>
                      </div>
                    </div>

                    {isConfirmingDelete ? (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 space-y-2.5 text-xs text-rose-900">
                        <p className="font-bold">
                          Xác nhận xóa hồ sơ &ldquo;{profLabel}&rdquo; khỏi thiết bị này?
                        </p>
                        <p>
                          Thành tích của con đang được lưu trên thiết bị này. Hãy sao lưu Hộ chiếu
                          Chiến binh trước khi xóa nếu con muốn giữ lại.
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleExportClick(prof.profileId)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-800 font-bold cursor-pointer"
                          >
                            Sao lưu trước
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteProfile(prof.profileId);
                              setConfirmDeleteId(null);
                              setNotice({ kind: 'ok', text: `Đã xóa hồ sơ "${profLabel}".` });
                            }}
                            className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold cursor-pointer"
                          >
                            Xóa vĩnh viễn
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-rose-100 font-semibold cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                          {!isActive ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await onSwitchProfile(prof.profileId);
                                setNotice({
                                  kind: 'ok',
                                  text: `Đã chuyển sang Chiến binh "${profLabel}".`,
                                });
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Chọn Chiến binh này</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setTab('profile')}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#101C3D] text-xs font-bold whitespace-nowrap cursor-pointer"
                            >
                              <span>Đổi tên / Avatar</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleExportClick(prof.profileId)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold whitespace-nowrap cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Sao lưu</span>
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(prof.profileId)}
                          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Xóa</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================
          TAB 3: HỘ CHIẾU CHIẾN BINH (WARRIOR PASSPORT) & CÀI ĐẶT LƯU TRỮ
         =================================================================== */}
      {tab === 'passport' && (
        <div className="space-y-6">
          {/* Backup & Restore Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Export Warrior Passport */}
            <section className="rounded-3xl bg-white border border-sky-200/80 p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#2563EB] font-bold text-xs">
                  <FileJson className="w-4 h-4" />
                  <span>Sao lưu tiến độ sang tệp JSON</span>
                </div>
                <h2 className="font-game-display text-xl font-extrabold text-[#101C3D]">
                  Sao lưu Hộ chiếu Chiến binh
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Tải xuống tệp{' '}
                  <code className="font-mono text-xs">MathWarriors_Passport_YYYY-MM-DD.json</code>{' '}
                  chứa đầy đủ XP, Level, Nhân vật, Ngân hàng câu sai và Lịch sử học tập của{' '}
                  <strong>{displayName}</strong>. Không chứa khóa bí mật hay thông tin quản trị.
                </p>
                <p className="text-xs text-slate-500">
                  Lần sao lưu gần nhất:{' '}
                  <strong className="text-[#101C3D]">
                    {formatDateTime(activeProfile.lastBackupAt)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleExportClick(activeProfile.profileId)}
                className="btn-game btn-game-gold inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-extrabold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>SAO LƯU HỘ CHIẾU CHIẾN BINH</span>
              </button>
            </section>

            {/* Import Warrior Passport */}
            <section className="rounded-3xl bg-white border border-sky-200/80 p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs">
                  <Upload className="w-4 h-4" />
                  <span>Khôi phục trên trình duyệt hoặc thiết bị mới</span>
                </div>
                <h2 className="font-game-display text-xl font-extrabold text-[#101C3D]">
                  Khôi phục Hộ chiếu Chiến binh
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Chọn tệp Hộ chiếu JSON từ máy. Hệ thống sẽ kiểm tra định dạng, App ID, phiên bản
                  dữ liệu, tính nhất quán của XP, tính lại Level từ XP và đối chiếu ngân hàng câu
                  hỏi trước khi khôi phục. Nếu tệp lỗi, dữ liệu hiện tại sẽ không bị thay đổi.
                </p>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={restoreBusy}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full btn-game btn-game-royal inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-extrabold cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {restoreBusy ? 'Đang kiểm tra tệp...' : 'KHÔI PHỤC HỘ CHIẾU CHIẾN BINH'}
                  </span>
                </button>
              </div>
            </section>
          </div>

          {/* Pending Restore Validation & Conflict Resolution Card */}
          {pendingValidation && (
            <section className="rounded-3xl bg-white border-2 border-[#2563EB] p-5 sm:p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-game-display text-lg font-extrabold text-[#101C3D]">
                  Kết quả kiểm tra tệp Hộ chiếu: {restoreFileName}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setPendingValidation(null);
                    setRestoreFileName('');
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Hủy bỏ
                </button>
              </div>

              {!pendingValidation.valid ? (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-1.5 text-sm text-rose-900">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Tệp không hợp lệ — Dữ liệu hiện tại được giữ nguyên</span>
                  </p>
                  <ul className="list-disc pl-5 text-xs space-y-1">
                    {pendingValidation.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
                      <p className="text-slate-500">Hồ sơ trong tệp</p>
                      <p className="font-bold text-sm text-[#101C3D] mt-0.5">
                        {getProfileDisplayLabel(pendingValidation.normalizedPassport!.profile)}
                      </p>
                      <p className="font-mono text-slate-600 mt-1">
                        Level {pendingValidation.normalizedPassport!.profile.level} ·{' '}
                        {pendingValidation.normalizedPassport!.profile.xp.toLocaleString('vi-VN')}{' '}
                        XP
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
                      <p className="text-slate-500">Thời điểm sao lưu</p>
                      <p className="font-bold text-sm text-[#101C3D] mt-0.5">
                        {formatDateTime(pendingValidation.normalizedPassport!.backupDate)}
                      </p>
                      <p className="text-slate-600 mt-1">
                        Nhật ký giao dịch:{' '}
                        {pendingValidation.normalizedPassport!.transactions.length} dòng
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
                      <p className="text-slate-500">Tương thích ngân hàng đề</p>
                      <p className="font-bold text-sm text-emerald-700 mt-0.5">
                        Khớp {pendingValidation.bankCompatibility?.matchedQuestionCount ?? 0}/
                        {pendingValidation.bankCompatibility?.referencedQuestionCount ?? 0} câu hỏi
                      </p>
                      <p className="text-slate-600 mt-1">
                        Schema v{pendingValidation.normalizedPassport!.schemaVersion} · Đã kiểm tra
                      </p>
                    </div>
                  </div>

                  {pendingValidation.warnings.length > 0 && (
                    <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 space-y-1">
                      <p className="font-bold">Lưu ý kiểm tra toàn vẹn:</p>
                      <ul className="list-disc pl-5 space-y-0.5">
                        {pendingValidation.warnings.map((w, idx) => (
                          <li key={idx}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {pendingValidation.conflict?.existsLocally ? (
                    <div className="rounded-2xl bg-amber-50/80 border border-amber-300 p-4 space-y-3">
                      <p className="font-bold text-sm text-amber-950">
                        Hồ sơ này đã tồn tại trên thiết bị! Con muốn xử lý thế nào?
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl bg-white border border-amber-200 p-3">
                          <p className="font-bold text-[#101C3D]">Hồ sơ hiện tại trên máy</p>
                          <p className="text-slate-600 mt-1">
                            Cập nhật: {formatDateTime(pendingValidation.conflict.existingUpdatedAt)}
                          </p>
                          <p className="font-mono text-slate-700 mt-0.5">
                            Level {pendingValidation.conflict.existingLevel ?? 1} ·{' '}
                            {(pendingValidation.conflict.existingXp ?? 0).toLocaleString('vi-VN')} XP
                          </p>
                        </div>
                        <div className="rounded-xl bg-white border border-amber-200 p-3">
                          <p className="font-bold text-[#2563EB]">Bản sao lưu sắp khôi phục</p>
                          <p className="text-slate-600 mt-1">
                            Sao lưu lúc:{' '}
                            {formatDateTime(pendingValidation.conflict.incomingBackupDate)}
                          </p>
                          <p className="font-mono text-slate-700 mt-0.5">
                            Level {pendingValidation.conflict.incomingLevel} ·{' '}
                            {pendingValidation.conflict.incomingXp.toLocaleString('vi-VN')} XP
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-amber-900">
                        Hệ thống không tự cộng dồn XP giữa hai bản. Nếu chọn khôi phục bản sao lưu,
                        hệ thống sẽ tự động tải xuống bản dự phòng của hồ sơ hiện tại trước khi ghi
                        đè.
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPendingValidation(null);
                            setRestoreFileName('');
                            setNotice({ kind: 'ok', text: 'Đã giữ nguyên hồ sơ hiện tại.' });
                          }}
                          className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer"
                        >
                          Giữ hồ sơ hiện tại
                        </button>
                        <button
                          type="button"
                          disabled={restoreBusy}
                          onClick={() => handleConfirmRestore(true)}
                          className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                        >
                          Sao lưu bản cũ &amp; Khôi phục bản sao lưu
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPendingValidation(null);
                          setRestoreFileName('');
                        }}
                        className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        disabled={restoreBusy}
                        onClick={() => handleConfirmRestore(false)}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Xác nhận khôi phục Hộ chiếu</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Storage Settings & Lightweight Preferences */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Storage Status */}
            <section className="rounded-3xl bg-white border border-sky-200/80 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-game-display text-lg font-extrabold text-[#101C3D] flex items-center gap-2">
                  <Database className="w-5 h-5 text-[#2563EB]" />
                  <span>Cài đặt lưu trữ cục bộ (Local-First)</span>
                </h2>
                <button
                  type="button"
                  onClick={() => void onRefreshStorageEstimate()}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Làm mới</span>
                </button>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-600">Trạng thái lưu dữ liệu</span>
                  <span
                    className={`font-bold ${
                      storageStatus.saveState === 'error' ||
                      storageStatus.saveState === 'unavailable'
                        ? 'text-rose-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    {saveStateLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-600">Bộ lưu trữ chính</span>
                  <span className="font-semibold text-[#101C3D]">
                    {storageStatus.backend === 'indexeddb'
                      ? 'IndexedDB trên trình duyệt'
                      : 'Bộ nhớ tạm (IndexedDB bị chặn)'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-600">Dung lượng đang dùng</span>
                  <span className="font-mono tabular-nums text-xs font-bold text-[#101C3D]">
                    {formatBytesCompact(storageStatus.quotaUsedBytes)} /{' '}
                    {formatBytesCompact(storageStatus.quotaTotalBytes)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-600">Lần lưu gần nhất</span>
                  <span className="text-xs font-semibold text-slate-700">
                    {formatDateTime(storageStatus.lastSavedAt ?? activeProfile.updatedAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-600">Quyền lưu trữ bền vững (Storage API)</span>
                  <span className="text-xs font-bold text-[#101C3D]">
                    {storageStatus.isPersistent === true
                      ? 'Đã bật'
                      : storageStatus.isPersistent === false
                        ? 'Chưa bật'
                        : 'Chưa xác định'}
                  </span>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={handlePersistRequest}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-[#101C3D] cursor-pointer"
                >
                  <HardDrive className="w-4 h-4 text-[#2563EB]" />
                  <span>Yêu cầu lưu trữ bền vững từ trình duyệt</span>
                </button>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Dữ liệu học tập và XP/Level được lưu hoàn toàn cục bộ trên thiết bị của con, không
                  gửi lên máy chủ ngoài và chỉ phục vụ mục đích luyện tập cá nhân. Quyền lưu trữ bền
                  vững giúp giảm nguy cơ trình duyệt tự dọn dẹp nhưng không đảm bảo dữ liệu tồn tại
                  vĩnh viễn nếu người dùng xóa dữ liệu trình duyệt.
                </p>
              </div>
            </section>

            {/* Lightweight LocalStorage Preferences */}
            <section className="rounded-3xl bg-white border border-sky-200/80 p-5 sm:p-6 space-y-4">
              <h2 className="font-game-display text-lg font-extrabold text-[#101C3D] flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-600" />
                <span>Tùy chọn trải nghiệm (LocalStorage nhẹ)</span>
              </h2>
              <div className="divide-y divide-slate-100">
                <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    {preferences.soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#2563EB]" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-slate-400" />
                    )}
                    <div>
                      <p className="text-sm font-bold text-[#101C3D]">Âm thanh tương tác</p>
                      <p className="text-xs text-slate-500">
                        Hiệu ứng đúng, sai, chúc mừng chiến thắng.
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.soundEnabled}
                    onChange={(e) => onUpdatePreferences({ soundEnabled: e.target.checked })}
                    className="w-5 h-5 accent-[#2563EB]"
                  />
                </label>

                <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <div>
                      <p className="text-sm font-bold text-[#101C3D]">Hiệu ứng pháo hoa chúc mừng</p>
                      <p className="text-xs text-slate-500">
                        Bật/tắt pháo hoa khi đạt chuỗi đúng, 3 sao hoặc thăng cấp.
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.effectsEnabled}
                    onChange={(e) => onUpdatePreferences({ effectsEnabled: e.target.checked })}
                    className="w-5 h-5 accent-[#2563EB]"
                  />
                </label>

                <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <div>
                      <p className="text-sm font-bold text-[#101C3D]">Chế độ giảm chuyển động</p>
                      <p className="text-xs text-slate-500">
                        Tối ưu cho máy cấu hình thấp hoặc mắt dễ mỏi.
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.reducedMotion}
                    onChange={(e) => onUpdatePreferences({ reducedMotion: e.target.checked })}
                    className="w-5 h-5 accent-[#2563EB]"
                  />
                </label>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
