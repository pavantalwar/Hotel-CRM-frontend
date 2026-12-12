import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  Building2,
  Users,
  DoorOpen,
  UserCheck,
  Sparkles,
  TrendingUp,
  AlertCircle,
  Clock,
  CheckCircle2,
  Calendar,
  Layers,
  ChevronRight,
  ShieldCheck,
  Key,
} from 'lucide-react';

export default function HotelAdminDashboardView({ onNavigateTab }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.hotelAdminDashboard.getStats();
      if (res.success && res.data) {
        setStats(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard analytics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-400">
        <div className="w-9 h-9 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs font-semibold">Loading real-time hotel intelligence...</p>
      </div>
    );
  }

  const {
    total_hotels = 0,
    total_floors = 0,
    total_rooms = 0,
    vacant_rooms = 0,
    occupied_rooms = 0,
    maintenance_rooms = 0,
    total_staff = 0,
    total_guests = 0,
    total_guest_members = 0,
    plan = null,
    recent_guests = [],
    guest_growth = [],
  } = stats || {};

  // Maximum count for graph scale
  const maxGrowthCount = Math.max(...guest_growth.map((g) => g.count), 5);

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Property & Operations Overview</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time occupancy metrics, guest registrations, staff rosters, and active subscription status.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigateTab && onNavigateTab('guests')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/20 transition-all"
          >
            <UserCheck className="w-4 h-4" />
            <span>Manage Guests</span>
          </button>
          <button
            onClick={() => onNavigateTab && onNavigateTab('hotels')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 transition-all"
          >
            <Building2 className="w-4 h-4 text-slate-400" />
            <span>View Hotels</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* 4 PRIMARY METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Hotels */}
        <div
          onClick={() => onNavigateTab && onNavigateTab('hotels')}
          className="p-5 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-800 hover:border-blue-500/40 transition-all cursor-pointer shadow-lg group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">Total Hotels</span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">{total_hotels}</div>
          <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span>{total_floors} Floors across properties</span>
          </div>
        </div>

        {/* Total Guests Till Now */}
        <div
          onClick={() => onNavigateTab && onNavigateTab('guests')}
          className="p-5 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-800 hover:border-emerald-500/40 transition-all cursor-pointer shadow-lg group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">Total Guests</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">{total_guests}</div>
          <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>+{total_guest_members} Additional family members</span>
          </div>
        </div>

        {/* Total Staff */}
        <div
          onClick={() => onNavigateTab && onNavigateTab('staff')}
          className="p-5 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-800 hover:border-purple-500/40 transition-all cursor-pointer shadow-lg group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">Total Staff</span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">{total_staff}</div>
          <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
            <span>Active hotel operations crew</span>
          </div>
        </div>

        {/* Total Rooms & Vacancy */}
        <div
          onClick={() => onNavigateTab && onNavigateTab('rooms')}
          className="p-5 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-800 hover:border-amber-500/40 transition-all cursor-pointer shadow-lg group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">Total Rooms</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <DoorOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">{total_rooms}</div>
          <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-2">
            <span className="text-emerald-400 font-semibold">{vacant_rooms} Vacant</span>
            <span>•</span>
            <span className="text-rose-400 font-semibold">{occupied_rooms} Occupied</span>
          </div>
        </div>
      </div>

      {/* PLAN STATUS & ROOMS DISTRIBUTION ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Subscription Plan Banner */}
        <div className="p-6 rounded-2xl bg-[#0c101c] border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-white text-sm">Subscription Status</h3>
              </div>
              {plan?.is_expired ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  Expired
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Active
                </span>
              )}
            </div>

            {plan ? (
              <div className="space-y-3.5">
                <div>
                  <div className="text-lg font-bold text-white">{plan.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Property Limit: {plan.buildings_used} / {plan.buildings_allowed} Hotels Used
                  </div>
                </div>

                {/* Progress bar of allowed hotels */}
                <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        ((plan.buildings_used || 1) / (plan.buildings_allowed || 1)) * 100
                      )}%`,
                    }}
                  />
                </div>

                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800/80 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Valid From</span>
                    <span className="text-slate-200 font-medium">{plan.plan_start_date || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Valid Till</span>
                    <span className="text-slate-200 font-medium">{plan.plan_end_date || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
                    <span>Days Remaining</span>
                    <span className="text-amber-400 font-bold">{plan.days_remaining} Days</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-slate-500 text-xs">
                No active plan found. Please purchase a plan duration to link hotels.
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigateTab && onNavigateTab('plans')}
            className="w-full mt-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-600/30 to-amber-500/30 hover:from-amber-600/40 hover:to-amber-500/40 text-amber-300 border border-amber-500/30 transition-all flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Manage & Upgrade Plan</span>
          </button>
        </div>

        {/* Room Status Breakdown */}
        <div className="p-6 rounded-2xl bg-[#0c101c] border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                  <DoorOpen className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-white text-sm">Room Inventory Distribution</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">{total_rooms} Rooms</span>
            </div>

            <div className="space-y-4 my-2">
              {/* Vacant */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> Vacant
                  </span>
                  <span className="text-slate-300 font-bold">
                    {vacant_rooms} ({total_rooms ? Math.round((vacant_rooms / total_rooms) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full bg-slate-800/80 rounded-full h-2">
                  <div
                    className="bg-emerald-500 h-2 rounded-full"
                    style={{
                      width: `${total_rooms ? (vacant_rooms / total_rooms) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* Occupied */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-rose-400 font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" /> Occupied
                  </span>
                  <span className="text-slate-300 font-bold">
                    {occupied_rooms} ({total_rooms ? Math.round((occupied_rooms / total_rooms) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full bg-slate-800/80 rounded-full h-2">
                  <div
                    className="bg-rose-500 h-2 rounded-full"
                    style={{
                      width: `${total_rooms ? (occupied_rooms / total_rooms) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* Maintenance */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-amber-400 font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500" /> Under Maintenance
                  </span>
                  <span className="text-slate-300 font-bold">
                    {maintenance_rooms} ({total_rooms ? Math.round((maintenance_rooms / total_rooms) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full bg-slate-800/80 rounded-full h-2">
                  <div
                    className="bg-amber-500 h-2 rounded-full"
                    style={{
                      width: `${total_rooms ? (maintenance_rooms / total_rooms) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab && onNavigateTab('rooms')}
            className="w-full mt-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800/80 text-slate-200 border border-slate-800 transition-all flex items-center justify-center gap-1.5"
          >
            <DoorOpen className="w-3.5 h-3.5 text-blue-400" />
            <span>Open Room Manager</span>
          </button>
        </div>

        {/* Monthly Guest Growth Chart */}
        <div className="p-6 rounded-2xl bg-[#0c101c] border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-white text-sm">Guest Registrations</h3>
              </div>
              <span className="text-xs text-slate-400">Last 6 Months</span>
            </div>

            {/* Custom Bar Graph */}
            <div className="h-36 flex items-end justify-between gap-2 pt-4 px-2">
              {guest_growth.map((item, idx) => {
                const heightPercent = Math.max(12, Math.round((item.count / maxGrowthCount) * 100));
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="text-[10px] font-bold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.count}
                    </div>
                    <div
                      className="w-full bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t-lg transition-all group-hover:from-emerald-500 group-hover:to-teal-300"
                      style={{ height: `${heightPercent}%` }}
                    />
                    <span className="text-[10px] font-semibold text-slate-400">{item.month}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab && onNavigateTab('guests')}
            className="w-full mt-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800/80 text-slate-200 border border-slate-800 transition-all flex items-center justify-center gap-1.5"
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>View All Registered Guests</span>
          </button>
        </div>
      </div>

      {/* RECENT GUESTS TABLE */}
      <div className="p-6 rounded-2xl bg-[#0c101c] border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-white text-base">Recent Guest Check-ins & Bookings</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Latest guests registered across your hotel properties.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab && onNavigateTab('guests')}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            <span>View Full Directory</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recent_guests.length === 0 ? (
          <div className="py-10 text-center text-slate-500 text-xs">
            No guests registered yet. Go to the "Guests" tab to check-in your first guest!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-3 font-semibold">Guest Name</th>
                  <th className="pb-3 font-semibold">Contact Mobile</th>
                  <th className="pb-3 font-semibold">Hotel Property</th>
                  <th className="pb-3 font-semibold">ID Proof</th>
                  <th className="pb-3 font-semibold">Registered At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recent_guests.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3 font-medium text-white flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 font-bold flex items-center justify-center border border-blue-500/20 text-xs">
                        {g.name?.charAt(0) || 'G'}
                      </div>
                      <span>{g.name}</span>
                    </td>
                    <td className="py-3 text-slate-300 font-mono">{g.phone}</td>
                    <td className="py-3 text-slate-300">{g.hotel_name}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                        {g.id_proof_type}: {g.id_proof_number}
                      </span>
                    </td>
                    <td className="py-3 text-slate-400">{g.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
