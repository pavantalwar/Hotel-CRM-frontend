import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  CreditCard,
  Building2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  Receipt,
  ArrowUpRight,
} from 'lucide-react';

export default function GuestPaymentsView() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.guest.getPayments();
      if (res.success && res.data) {
        setPayments(res.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load payments history.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <CreditCard className="w-6 h-6 text-emerald-400" />
          <span>Payment Transactions & Receipts</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Detailed log of all online Razorpay settlements, advance payments, and hotel invoice records.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="py-20 text-center text-slate-400">
          <div className="w-8 h-8 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold">Loading payment transactions...</p>
        </div>
      )}

      {!loading && payments.length === 0 && (
        <div className="py-16 text-center rounded-3xl bg-slate-900/40 border border-slate-800 p-8 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-500 mx-auto">
            <CreditCard className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-200">No Payment Records Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Online Razorpay payments and completed settlements will be recorded here automatically.
          </p>
        </div>
      )}

      {!loading && payments.length > 0 && (
        <div className="rounded-3xl bg-[#0e1424] border border-slate-800/80 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/90 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800 tracking-wider">
                <tr>
                  <th className="py-3.5 px-5">Booking Reference</th>
                  <th className="py-3.5 px-5">Hotel Property</th>
                  <th className="py-3.5 px-5">Method</th>
                  <th className="py-3.5 px-5">Transaction ID</th>
                  <th className="py-3.5 px-5">Amount</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 px-5 font-mono font-bold text-blue-400">
                      {p.booking_code || 'N/A'}
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-semibold text-white">{p.hotel_name}</div>
                      <div className="text-[11px] text-slate-500">{p.hotel_city}</div>
                    </td>
                    <td className="py-4 px-5">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-semibold uppercase text-[10px]">
                        {p.payment_method === 'razorpay' ? 'Razorpay' : 'At Hotel'}
                      </span>
                    </td>
                    <td className="py-4 px-5 font-mono text-[11px] text-slate-400">
                      {p.razorpay_payment_id || p.razorpay_order_id || 'N/A'}
                    </td>
                    <td className="py-4 px-5 font-extrabold text-white text-sm">
                      &#8377;{Number(p.amount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          p.payment_status === 'success' || p.payment_status === 'paid'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {p.payment_status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-slate-400 text-[11px]">
                      {p.payment_date || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
