import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Save,
  Key,
  Shield,
} from 'lucide-react';

export default function StaffProfileView() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [gender, setGender] = useState('male');

  // Password Change
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  useEffect(() => {
    fetchStaffProfile();
  }, []);

  const fetchStaffProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.staffProfile.get();
      if (res.success && res.data) {
        const p = res.data;
        setProfile(p);
        setFullName(p.full_name || '');
        setMobile(p.mobile || '');
        setGender(p.gender || 'male');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch staff profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    setSuccessMsg('');
    try {
      await api.staffProfile.update({
        full_name: fullName,
        mobile,
        gender,
      });

      const user = api.getUser();
      if (user) {
        user.full_name = fullName;
        localStorage.setItem('user', JSON.stringify(user));
      }

      setSuccessMsg('Profile updated successfully!');
      fetchStaffProfile();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (newPassword !== confirmPassword) {
      setPassError('New password and confirm password do not match.');
      return;
    }
    if (newPassword.length < 8) {
      setPassError('Password must be at least 8 characters.');
      return;
    }

    setChangingPass(true);
    try {
      await api.hotelAdminProfile.changePassword({
        old_password: oldPassword,
        new_password: newPassword,
      });
      setPassSuccess('Password changed successfully!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPassSuccess(''), 4000);
    } catch (err) {
      setPassError(err.message || 'Failed to change password.');
    } finally {
      setChangingPass(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-400">
        <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs">Loading staff profile...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <User className="w-6 h-6 text-indigo-400" />
          <span>My Staff Profile & Account</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          View your staff role details, assigned properties, and manage your account security.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Staff Overview Banner */}
      <div className="p-6 rounded-2xl bg-[#0c101c] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 p-0.5 shadow-xl shadow-indigo-600/20">
            <div className="w-full h-full bg-[#0c101c] rounded-[14px] flex items-center justify-center text-2xl font-extrabold text-indigo-400">
              {profile?.full_name?.charAt(0) || 'S'}
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>{profile?.full_name}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                Staff
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              <span>{profile?.email}</span>
            </p>
            <p className="text-xs text-indigo-400 mt-0.5 font-medium flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" />
              <span>{profile?.designation || 'Staff Member'}</span>
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs space-y-1">
          <div className="text-[10px] text-slate-500 font-semibold uppercase">
            Managed Under
          </div>
          <div className="font-bold text-white">
            {profile?.hotel_admin_business || profile?.hotel_admin_name}
          </div>
          <div className="text-[11px] text-slate-400">
            Owner: {profile?.hotel_admin_name}
          </div>
          {profile?.joined_on && (
            <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-800">
              Joined on {profile.joined_on}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* EDIT DETAILS FORM */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#0c101c] border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <User className="w-4 h-4 text-indigo-400" />
            <h3 className="font-bold text-white text-sm">Personal Information</h3>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Email (Account)</label>
                <input
                  type="email"
                  disabled
                  value={profile?.email || ''}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Contact Mobile</label>
                <input
                  type="tel"
                  maxLength="15"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Role Designation</label>
                <input
                  type="text"
                  disabled
                  value={profile?.designation || 'Staff'}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 cursor-not-allowed"
                />
              </div>
            </div>

            {profile?.assigned_hotels && profile.assigned_hotels.length > 0 && (
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Available Hotels</label>
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-300 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>{profile.assigned_hotels.join(', ')}</span>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                type="submit"
                disabled={savingProfile}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all shadow-md disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* CHANGE PASSWORD */}
        <div className="p-6 rounded-2xl bg-[#0c101c] border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Key className="w-4 h-4 text-amber-400" />
              <h3 className="font-bold text-white text-sm">Security & Password</h3>
            </div>

            {passError && (
              <div className="mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{passError}</span>
              </div>
            )}

            {passSuccess && (
              <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{passSuccess}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3 text-xs mt-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Current Password *</label>
                <input
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">New Password *</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 chars"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Confirm Password *</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                disabled={changingPass}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold transition-all shadow-md disabled:opacity-50"
              >
                {changingPass ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          <div className="text-[11px] text-slate-500 pt-3 border-t border-slate-800">
            For password issues, you can also contact your Hotel Administrator.
          </div>
        </div>
      </div>
    </div>
  );
}
