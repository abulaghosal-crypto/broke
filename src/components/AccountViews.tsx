import React, { useState } from 'react';
import { CheckCircle2, Copy, ShieldCheck, Users } from 'lucide-react';
import { PlatformState, UserProfile } from '../types/platform';

export const KycView: React.FC<{
  state: PlatformState;
  onGoDashboard: () => void;
}> = ({ state, onGoDashboard }) => {
  const { kyc } = state;
  const checks = [
    'Identity Document Validity',
    'Proof of Address Verification',
    'Facial Biometric Match',
    'Sanctions List Screening',
    'Risk Assessment Score',
    'AML & Background Checks',
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
        <div className="flex flex-col gap-3 border-b border-slate-800 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Identity Verification (KYC)</h2>
            <p className="text-xs text-slate-400">
              Submitted {kyc.submittedDate} · Uncapped trading and withdrawal access enabled
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            {kyc.status}
          </span>
        </div>

        <div className="mt-6 space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-white">1. Applicant Details</h3>
            <div className="mt-3 grid grid-cols-1 gap-4 rounded-lg border border-slate-800 bg-slate-900/50 p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="text-slate-400">Full Name</span>
                <p className="mt-0.5 font-medium text-white">{kyc.fullName}</p>
              </div>
              <div>
                <span className="text-slate-400">Date of Birth</span>
                <p className="mt-0.5 font-medium text-white">{kyc.dateOfBirth}</p>
              </div>
              <div>
                <span className="text-slate-400">Phone Number</span>
                <p className="mt-0.5 font-mono text-white">{kyc.phoneNumber}</p>
              </div>
              <div>
                <span className="text-slate-400">Document Type</span>
                <p className="mt-0.5 font-medium text-white">{kyc.documentType}</p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-400">Residential Address</span>
                <p className="mt-0.5 font-medium text-white">{kyc.residentialAddress}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">2. Compliance Review</h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-xs text-slate-300 sm:grid-cols-2">
              {checks.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-300">
              Final Decision: <strong className="text-emerald-400">Approved</strong> — Full account limits active.
            </p>
            <button
              type="button"
              onClick={onGoDashboard}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              Return to Overview
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export const ReferralsView: React.FC<{ state: PlatformState }> = ({ state }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(state.profile.referralCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-blue-400">Partner & Referral Program</p>
            <h2 className="mt-1.5 text-2xl font-bold text-white">
              Invite Friends & Earn 10% Commission
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Share your referral code. Every verified deposit and managed investment by your network credits your wallet automatically.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 p-2">
            <span className="px-3 font-mono text-sm font-bold tracking-wider text-white">
              {state.profile.referralCode}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? 'Copied' : 'Copy Code'}
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-800 pt-5 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-400">Referral Earnings</p>
            <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">$0.00</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Direct Referrals</p>
            <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">0 Users</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Deposit Commission</p>
            <p className="mt-1 font-mono text-xl font-bold text-emerald-400 tabular-nums">10%</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Investment Commission</p>
            <p className="mt-1 font-mono text-xl font-bold text-emerald-400 tabular-nums">10%</p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#121826] p-8 text-center">
        <Users className="mx-auto h-8 w-8 text-slate-500" />
        <h3 className="mt-3 text-sm font-semibold text-white">Your Network Tree is Empty</h3>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
          Share your referral code ({state.profile.referralCode}) with colleagues to start tracking multi-level rewards.
        </p>
      </section>
    </div>
  );
};

export const SettingsView: React.FC<{
  state: PlatformState;
  onUpdateProfile: (profile: UserProfile) => void;
  onRevokeOtherSessions: () => void;
  onResetDemo: () => void;
}> = ({ state, onUpdateProfile, onRevokeOtherSessions, onResetDemo }) => {
  const [tab, setTab] = useState<'profile' | 'security'>('profile');
  const [form, setForm] = useState<UserProfile>(state.profile);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwFeedback, setPwFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(form);
    setSavedMsg('Profile preferences saved.');
    setTimeout(() => setSavedMsg(null), 2500);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw.length < 8) {
      setPwFeedback({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPw !== confirmPw) {
      setPwFeedback({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setPwFeedback({ type: 'success', text: 'Account password updated successfully.' });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#121826] p-1">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`rounded-md px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${
              tab === 'profile' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Profile Details
          </button>
          <button
            type="button"
            onClick={() => setTab('security')}
            className={`rounded-md px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${
              tab === 'security' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Security & Sessions
          </button>
        </div>

        <button
          type="button"
          onClick={onResetDemo}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
        >
          Reset Account Demo Data
        </button>
      </div>

      {tab === 'profile' ? (
        <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
          <div className="flex items-center gap-4 border-b border-slate-800 pb-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white shrink-0">
              {form.firstName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                {form.firstName} {form.lastName}
              </h3>
              <p className="text-xs text-slate-400">{form.email}</p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-username" className="block text-xs font-medium text-slate-300">
                Username
              </label>
              <input
                id="prof-username"
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-language" className="block text-xs font-medium text-slate-300">
                Language
              </label>
              <select
                id="prof-language"
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="English">English</option>
                <option value="Spanish">Español</option>
                <option value="German">Deutsch</option>
                <option value="Japanese">日本語</option>
              </select>
            </div>

            <div>
              <label htmlFor="prof-first" className="block text-xs font-medium text-slate-300">
                First Name
              </label>
              <input
                id="prof-first"
                type="text"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-last" className="block text-xs font-medium text-slate-300">
                Last Name
              </label>
              <input
                id="prof-last"
                type="text"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-email" className="block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            {savedMsg && (
              <p className="sm:col-span-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                {savedMsg}
              </p>
            )}

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Save Changes
              </button>
            </div>
          </form>
        </section>
      ) : (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
            <div className="flex items-center gap-2 text-base font-semibold text-white">
              <ShieldCheck className="h-5 w-5 text-blue-400" />
              <h3>Change Password</h3>
            </div>

            <form onSubmit={handlePasswordSubmit} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="cur-pw" className="block text-xs font-medium text-slate-300">
                  Current Password
                </label>
                <input
                  id="cur-pw"
                  type="password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="new-pw" className="block text-xs font-medium text-slate-300">
                  New Password
                </label>
                <input
                  id="new-pw"
                  type="password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="conf-pw" className="block text-xs font-medium text-slate-300">
                  Confirm New Password
                </label>
                <input
                  id="conf-pw"
                  type="password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              {pwFeedback && (
                <p
                  className={`sm:col-span-2 rounded-lg px-3 py-2 text-xs ${
                    pwFeedback.type === 'error'
                      ? 'border border-rose-500/30 bg-rose-500/10 text-rose-300'
                      : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  }`}
                >
                  {pwFeedback.text}
                </p>
              )}

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Update Password
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-white">Active Sessions</h3>
                <p className="text-xs text-slate-400">Devices currently signed in to your account</p>
              </div>
              {state.sessions.length > 1 && (
                <button
                  type="button"
                  onClick={onRevokeOtherSessions}
                  className="text-xs font-medium text-rose-400 hover:text-rose-300 whitespace-nowrap"
                >
                  Log out other devices
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-800">
              {state.sessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-3.5 text-xs">
                  <div>
                    <p className="font-mono font-medium text-white">
                      {s.ip} · <span className="font-sans text-slate-300">{s.location}</span>
                    </p>
                    <p className="mt-0.5 text-slate-500">{s.device}</p>
                  </div>
                  <span className={s.isCurrent ? 'font-medium text-emerald-400' : 'text-slate-400'}>
                    {s.lastActive}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
