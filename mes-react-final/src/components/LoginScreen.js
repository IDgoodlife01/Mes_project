import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Key, UserPlus, LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import rammuraLogo from '../rammura_logo.jpg';

// 백엔드에 AuthController/Security 계층이 없으므로, 로그인/회원가입은
// 서버 검증이 아닌 "단말기 사용자 식별" 목적의 로컬 세션 생성으로 동작한다.
// L1(설비)/L2(수집기)만 실 데이터를 다루고, 여기서는 화면에 표시할 사원 정보만 구성한다.
export default function LoginScreen({ onLoginSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('현장관리자');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!username.trim() || !password.trim()) {
      setError('사원 전산 ID와 접속 비밀번호를 입력해 주십시오.');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        if (!fullName.trim()) {
          setError('사원 성명을 입력해 주십시오.');
          return;
        }
        // 서버 등록 없이 즉시 로그인 가능 안내로 전환 (현장 단말 특성상 승인 절차 생략)
        setSuccess('등록이 완료되었습니다. 로그인 해주십시오.');
        setIsSignUp(false);
        setPassword('');
      } else {
        onLoginSuccess({
          username: username.trim(),
          fullName: fullName.trim() || username.trim(),
          role,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login-container" className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-800 relative p-4">

      <motion.div
        id="login-glass-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8 shadow-sm relative z-10"
      >
        {/* 상단 로고 */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="inline-flex items-center justify-center mb-2 overflow-hidden w-64 h-16 mx-auto">
            <img src={rammuraLogo} alt="RamMura Logo" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
          </div>
        </div>

        {/* 에러 / 성공 알림 */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded text-rose-700 text-xs flex items-center gap-2"
            >
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded text-emerald-700 text-xs flex items-center gap-2"
            >
              <CheckCircle2 size={15} className="shrink-0" />
              <span>{success}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">사원 전산 ID</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Shield size={14} />
              </span>
              <input
                type="text"
                required
                placeholder="ID를 입력하세요"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded py-2 pl-9 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">접속 비밀번호</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Key size={14} />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded py-2 pl-9 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
              />
            </div>
          </div>

          {isSignUp && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">사원 성명</label>
                <input
                  type="text"
                  required
                  placeholder="홍길동"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-2 px-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">직무 권한</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-2 px-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                >
                  <option value="현장관리자">현장 오퍼레이터 (현장관리자)</option>
                  <option value="총괄관리자">공장 소장 (총괄관리자)</option>
                </select>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-slate-900 hover:bg-slate-850 text-white text-xs font-semibold py-2.5 rounded shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-55"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : isSignUp ? (
              <>
                <UserPlus size={14} />
                <span>승인 등록 신청</span>
              </>
            ) : (
              <>
                <LogIn size={14} />
                <span>공정 시스템 접속</span>
              </>
            )}
          </button>
        </form>

        {/* 로그인 / 회원가입 토글 */}
        <div className="mt-6 text-center border-t border-slate-100 pt-4">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
              setSuccess('');
            }}
            className="text-xs text-slate-500 hover:text-slate-800 underline underline-offset-4 focus:outline-none"
          >
            {isSignUp ? '이미 등록된 사원이십니까? 로그인하기' : '신규 가동 오퍼레이터이십니까? 사원 신청'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
