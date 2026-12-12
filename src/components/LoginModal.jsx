import React, { useState } from 'react';
import { api } from '../api/client';
import { Building2, KeyRound, Mail, ShieldAlert, Sparkles, Send, CheckCircle2, AlertCircle } from 'lucide-react';

export default function LoginModal({ onLoginSuccess, onGoToGuestPortal }) {
  const [tab, setTab] = useState('password'); // 'password' or 'otp'
  const [role, setRole] = useState('hotel_admin');
  const [email, setEmail] = useState('admin@hotelcrm.com');
  const [password, setPassword] = useState('AdminPassword123');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Handle Send OTP
  const handleSendOtp = async (e) => {
    e?.preventDefault();
    if (!email) {
      setError('Please enter your email address first.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.auth.sendOtp(email, role);
      setOtpSent(true);
      setSuccessMsg(res.message || 'OTP sent to your email successfully!');
      setCountdown(300);
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Login Submit
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      let payload = { email, role };
      if (tab === 'password') {
        payload.password = password;
      } else {
        if (!otp) {
          setError('Please enter the 6-digit OTP.');
          setLoading(false);
          return;
        }
        payload.otp = otp;
      }

      const res = await api.auth.login(payload);
      if (res.success && res.data) {
        api.setAuth(res.data, {
          email,
          role,
          full_name: res.data.full_name || email.split('@')[0],
        });
        onLoginSuccess();
      } else {
        setError(res.message || 'Login failed.');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-md glass-panel rounded-2xl border border-slate-700/60 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 text-center border-b border-slate-800 bg-gradient-to-b from-indigo-950/30 to-transparent">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-indigo-600 to-amber-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-3">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">HotelCRM Portal</h2>
          <p className="text-xs text-slate-400 mt-1">Sign in to manage hotels, floors, rooms & staff</p>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-800 bg-slate-950/50">
          <button
            onClick={() => {
              setTab('password');
              setError('');
            }}
            className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 ${
              tab === 'password'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Password Login
          </button>
          <button
            onClick={() => {
              setTab('otp');
              setError('');
            }}
            className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 ${
              tab === 'otp'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Email OTP Login
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Role selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">User Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="hotel_admin">Hotel Admin (Hotel Owner)</option>
              <option value="staff">Hotel Staff</option>
              <option value="super_admin">Super Administrator</option>
            </select>
          </div>

          {/* Email input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hotelcrm.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600"
              />
            </div>
          </div>

          {/* Conditional: Password or OTP */}
          {tab === 'password' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600"
                />
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">One-Time Password (OTP)</label>
                {countdown > 0 ? (
                  <span className="text-[11px] text-amber-400 font-mono">Expires in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                    {otpSent ? 'Resend OTP' : 'Send OTP to Email'}
                  </button>
                )}
              </div>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit code"
                className="w-full text-center tracking-widest text-lg font-mono font-bold py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-indigo-400 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600 placeholder:tracking-normal placeholder:font-sans placeholder:text-sm"
              />
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 active:scale-[0.99] transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <span>Sign In to Dashboard</span>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 text-center bg-slate-950/40 text-[11px] text-slate-500 space-y-2">
          {onGoToGuestPortal && (
            <button
              type="button"
              onClick={onGoToGuestPortal}
              className="w-full py-2 px-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Looking to Book a Stay? Visit Guest Booking Website</span>
              <span>&rarr;</span>
            </button>
          )}
          <div>Connected to Django Backend at <code className="text-slate-400">127.0.0.1:8000</code></div>
        </div>
      </div>
    </div>
  );
}
