import React, { useState } from 'react';
import { type User } from 'firebase/auth';
import {
  Lock,
  ShieldAlert,
  ShieldCheck,
  LogOut,
  ArrowLeft,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { signInOwnerWithGoogle, signOutOwner } from '../firebase';

interface AdminAccessGateProps {
  user: User | null;
  authLoading: boolean;
  isOwner: boolean;
  cloudSyncing: boolean;
  cloudNotice: string | null;
  onBackHome: () => void;
  children: React.ReactNode;
}

export const AdminAccessGate: React.FC<AdminAccessGateProps> = ({
  user,
  authLoading,
  isOwner,
  cloudSyncing,
  cloudNotice,
  onBackHome,
  children,
}) => {
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInOwnerWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Cửa sổ đăng nhập đã bị đóng trước khi hoàn tất.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Trình duyệt đang chặn cửa sổ đăng nhập Google. Hãy cho phép popup và thử lại.');
      } else {
        setAuthError('Không thể đăng nhập bằng Google lúc này. Vui lòng thử lại.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSwitchAccount = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signOutOwner();
      await signInOwnerWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code !== 'auth/popup-closed-by-user') {
        setAuthError('Không thể chuyển tài khoản lúc này. Vui lòng thử lại.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutOwner();
    onBackHome();
  };

  if (authLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <Loader2 className="w-7 h-7 text-blue-600 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-700">
            Đang xác thực quyền chủ sở hữu ứng dụng...
          </p>
        </div>
      </div>
    );
  }

  // Case 1: Not signed in yet
  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12 sm:py-16 animate-pop-in">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 inline-flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Khu vực Quản trị Ngân hàng Đề
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Khu vực này được bảo vệ và chỉ dành riêng cho{' '}
              <strong className="text-slate-900">chủ sở hữu ứng dụng</strong>. Vui lòng đăng nhập
              bằng tài khoản Google của chủ sở hữu để thêm, sửa hoặc cập nhật bộ đề.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
              {authError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleGoogleSignIn}
              className="btn-tactile w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm rounded-xl border-b-4 border-blue-800 whitespace-nowrap cursor-pointer"
            >
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              {signingIn ? 'Đang đăng nhập...' : 'Đăng nhập Google (Chủ sở hữu)'}
            </button>

            <button
              type="button"
              onClick={onBackHome}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại học tập
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Case 2: Signed in, but NOT the verified app owner
  if (!isOwner) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12 sm:py-16 animate-pop-in">
        <div className="bg-white border border-rose-200 rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 inline-flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Không có quyền truy cập Quản trị
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tài khoản{' '}
              <strong className="text-slate-900 break-all">{user.email ?? 'hiện tại'}</strong>{' '}
              không phải là chủ sở hữu ứng dụng nên không thể truy cập khu vực quản trị ngân hàng
              đề.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
              {authError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSwitchAccount}
              className="btn-tactile w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-sm rounded-xl whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${signingIn ? 'animate-spin' : ''}`} />
              Đổi tài khoản Google
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất &amp; Về học tập
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Case 3: Verified App Owner — full access
  return (
    <div className="space-y-0">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            <div className="min-w-0 text-xs sm:text-sm">
              <span className="font-bold text-emerald-950">Chế độ Chủ sở hữu: </span>
              <span className="text-emerald-800 break-all">{user.email}</span>
              {cloudSyncing && (
                <span className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Đang đồng bộ Cloud...
                </span>
              )}
              {!cloudSyncing && cloudNotice && (
                <span className="ml-2 text-xs font-semibold text-emerald-700">
                  · {cloudNotice}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 hover:bg-emerald-100 text-emerald-900 text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Đăng xuất quản trị
          </button>
        </div>
      </div>

      {children}
    </div>
  );
};
