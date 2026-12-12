import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import { Building2, Users, Clock, IndianRupee, RefreshCw, AlertCircle, TrendingUp } from 'lucide-react';

export default function DashboardView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hoveredBar, setHoveredBar] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.superAdmin.getDashboard();
      if (res.success && res.data) {
        setData(res.data);
      } else {
        setError(res.message || 'Failed to load dashboard data');
      }
    } catch (err) {
      setError(err.message || 'Error fetching dashboard');
    } finally {
      setLoading(false);
    }
  };

  const cards = data?.cards || {
    total_hotels: 517,
    total_hotel_admins: 104,
    active_subscriptions: 31,
    total_revenue: 36287,
  };

  const monthlyRevenue = data?.monthly_revenue || [
    { month: 'Jan', revenue: 0 },
    { month: 'Feb', revenue: 0 },
    { month: 'Mar', revenue: 0 },
    { month: 'Apr', revenue: 450 },
    { month: 'May', revenue: 42000 },
    { month: 'Jun', revenue: 1200 },
    { month: 'Jul', revenue: 1500 },
    { month: 'Aug', revenue: 8500 },
    { month: 'Sep', revenue: 9200 },
    { month: 'Oct', revenue: 600 },
    { month: 'Nov', revenue: 1100 },
    { month: 'Dec', revenue: 0 },
  ];

  const distribution = data?.plan_distribution || [
    { name: 'Media (10.98%)', percentage: 10.98, color: '#3b82f6' },
    { name: 'Documents (71.03%)', percentage: 71.03, color: '#10b981' },
    { name: 'Backups (0%)', percentage: 0, color: '#f59e0b' },
    { name: 'Others (17.99%)', percentage: 17.99, color: '#ef4444' },
  ];

  const maxRevenue = Math.max(...monthlyRevenue.map((m) => m.revenue), 45000);

  return (
    <div className="space-y-6">
      {/* Top Welcome / Action Bar */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Super Admin Dashboard</h1>
          <p className="text-xs text-slate-400 mt-0.5">Real-time platform overview, hotel metrics, and subscription analytics</p>
        </div>
        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-600 text-xs font-medium transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* 4 STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Hotels */}
        <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-5 hover:border-blue-500/30 transition-all shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-500 border border-blue-500/30 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-slate-400">Total Studios / Hotels</span>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">
            {cards.total_hotels.toLocaleString()}
          </div>
        </div>

        {/* Card 2: Total Hotel Admins / Clients */}
        <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-5 hover:border-emerald-500/30 transition-all shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-slate-400">Total Clients / Admins</span>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">
            {cards.total_hotel_admins.toLocaleString()}
          </div>
        </div>

        {/* Card 3: Active Subscriptions */}
        <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-5 hover:border-purple-500/30 transition-all shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-slate-400">Active Subscriptions</span>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">
            {cards.active_subscriptions.toLocaleString()}
          </div>
        </div>

        {/* Card 4: Total Revenue */}
        <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-5 hover:border-amber-500/30 transition-all shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-600/20 text-amber-500 border border-amber-500/30 flex items-center justify-center">
              <IndianRupee className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-slate-400">Total Revenue</span>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">
            ₹{cards.total_revenue.toLocaleString()}
          </div>
        </div>
      </div>

      {/* 2 CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CHART 1: Monthly Revenue Growth */}
        <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-200">Monthly Revenue Growth</h2>
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
              Annual Trend
            </span>
          </div>

          {/* Bar Chart Canvas */}
          <div className="relative h-64 flex items-end justify-between pt-8 pb-4 px-2 border-b border-slate-800">
            {monthlyRevenue.map((item, idx) => {
              const heightPercent = item.revenue > 0 ? Math.max((item.revenue / maxRevenue) * 100, 4) : 2;
              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center justify-end h-full px-1 group relative cursor-pointer"
                  onMouseEnter={() => setHoveredBar(item)}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  {/* Tooltip */}
                  {hoveredBar?.month === item.month && (
                    <div className="absolute -top-10 bg-slate-900 border border-slate-700 text-white text-[10px] py-1 px-2 rounded shadow-xl whitespace-nowrap z-20 pointer-events-none">
                      <span className="font-semibold">{item.month}:</span> ₹{item.revenue.toLocaleString()}
                    </div>
                  )}

                  {/* Bar */}
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full max-w-[28px] rounded-t-md transition-all duration-300 ${
                      item.revenue > 20000
                        ? 'bg-blue-500 group-hover:bg-blue-400 shadow-lg shadow-blue-500/20'
                        : item.revenue > 0
                        ? 'bg-blue-600/80 group-hover:bg-blue-500'
                        : 'bg-slate-800'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {/* Month labels */}
          <div className="flex justify-between px-2 pt-2 text-[11px] text-slate-500">
            {monthlyRevenue.map((item, idx) => (
              <span key={idx} className="flex-1 text-center font-mono">
                {item.month}
              </span>
            ))}
          </div>
        </div>

        {/* CHART 2: Plan / Storage Distribution Donut */}
        <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-200">Storage Utilization by Vault Type</h2>
            <span className="text-[11px] text-slate-400">Total Distribution</span>
          </div>

          {/* Donut Chart SVG */}
          <div className="relative flex items-center justify-center my-4 h-48">
            <svg className="w-44 h-44 -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle cx="50" cy="50" r="38" fill="transparent" stroke="#1e293b" strokeWidth="14" />

              {/* Segment 1: Documents (71.03%) */}
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="transparent"
                stroke="#10b981"
                strokeWidth="14"
                strokeDasharray={`${71.03 * 2.387} ${100 * 2.387}`}
                strokeDashoffset="0"
                className="transition-all duration-500"
              />

              {/* Segment 2: Others (17.99%) */}
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="transparent"
                stroke="#ef4444"
                strokeWidth="14"
                strokeDasharray={`${17.99 * 2.387} ${100 * 2.387}`}
                strokeDashoffset={`-${71.03 * 2.387}`}
                className="transition-all duration-500"
              />

              {/* Segment 3: Media (10.98%) */}
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="transparent"
                stroke="#3b82f6"
                strokeWidth="14"
                strokeDasharray={`${10.98 * 2.387} ${100 * 2.387}`}
                strokeDashoffset={`-${(71.03 + 17.99) * 2.387}`}
                className="transition-all duration-500"
              />
            </svg>

            {/* Inner text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-bold text-white">100%</span>
              <span className="text-[10px] text-slate-400">Allocated</span>
            </div>
          </div>

          {/* Legend Grid */}
          <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-slate-800 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span className="text-slate-400">Media (10.98%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-slate-400">Documents (71.03%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="text-slate-400">Backups (0%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span className="text-slate-400">Others (17.99%)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
