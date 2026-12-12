import React, { useState, useEffect } from 'react';
import {
  Bell,
  X,
  CreditCard,
  Building2,
  DoorOpen,
  Volume2,
  VolumeX,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import {
  isSoundAlertsEnabled,
  setSoundAlertsEnabled,
  testBookingChime,
} from '../utils/soundAlerts';

export default function BookingChimeNotificationToast({
  notification,
  onDismiss,
  onViewBooking,
}) {
  const [soundEnabled, setSoundEnabled] = useState(isSoundAlertsEnabled());
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!notification) return;

    setProgress(100);
    const duration = 9000; // 9 seconds
    const interval = 50;
    const step = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev <= step) {
          clearInterval(timer);
          onDismiss();
          return 0;
        }
        return prev - step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [notification, onDismiss]);

  if (!notification) return null;

  const handleToggleSound = (e) => {
    e.stopPropagation();
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    setSoundAlertsEnabled(nextState);
  };

  const handleTestSound = (e) => {
    e.stopPropagation();
    testBookingChime();
  };

  return (
    <div className="fixed top-5 right-5 z-[9999] max-w-md w-full animate-in slide-in-from-top-4 fade-in duration-300">
      <div className="relative overflow-hidden rounded-2xl bg-[#0e1424]/95 backdrop-blur-xl border-2 border-emerald-500/40 shadow-2xl shadow-emerald-500/20 text-white p-4.5">
        {/* Glowing pulse aura */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none animate-pulse" />

        {/* Top row: Alert Badge, Sound Toggle & Close */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>Live Online Booking Alert</span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Audio Toggle */}
            <button
              onClick={handleToggleSound}
              className={`p-1.5 rounded-lg border text-xs transition-colors ${
                soundEnabled
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
              }`}
              title={soundEnabled ? 'Chime Sound Enabled (Click to Mute)' : 'Chime Sound Muted (Click to Enable)'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            {/* Test Chime */}
            <button
              onClick={handleTestSound}
              className="px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-600 text-[11px] text-slate-300 hover:text-white transition-colors"
              title="Test chime sound"
            >
              Test Bell
            </button>

            {/* Dismiss */}
            <button
              onClick={onDismiss}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body: Ringing Icon & Message */}
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-lg shadow-emerald-600/30 shrink-0 mt-0.5 animate-bounce">
            <div className="w-full h-full bg-[#0a0f1d] rounded-[10px] flex items-center justify-center">
              <Bell className="w-5 h-5 text-emerald-400 animate-pulse" />
            </div>
          </div>

          <div className="space-y-1.5 flex-1 min-w-0">
            {/* Main message requested by user */}
            <h4 className="text-sm font-extrabold text-white leading-snug tracking-tight">
              {notification.message || '🔔 New Online Booking Confirmed!'}
            </h4>

            {/* Details tags */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-300">
              {notification.hotel_name && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700">
                  <Building2 className="w-3 h-3 text-blue-400" />
                  <span>{notification.hotel_name}</span>
                </span>
              )}
              {notification.custom_booking_code && (
                <span className="px-2 py-0.5 rounded bg-blue-500/15 border border-blue-500/30 font-mono text-blue-300 font-bold">
                  {notification.custom_booking_code}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="mt-3.5 pt-2.5 border-t border-slate-800/80 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            Real-Time WebSocket Sync Active
          </span>

          <button
            onClick={() => {
              if (onViewBooking) onViewBooking(notification);
              onDismiss();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/25 cursor-pointer"
          >
            <span>View Reservation</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Auto-Dismiss Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
