import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { CreditCard, Check, Sparkles, AlertCircle, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

export default function PlansView({ onPlanUpdated }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const res = await api.plans.list();
      if (res.success && res.data) {
        setPlans(res.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch subscription plans.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (duration) => {
    setProcessingId(duration.id);
    setError('');
    setSuccessMsg('');

    try {
      // 1. Create Razorpay order on Django backend
      const orderRes = await api.plans.createOrder(duration.id);
      if (!orderRes.success || !orderRes.data) {
        throw new Error(orderRes.message || 'Failed to create Razorpay order.');
      }

      const { order_id, amount, currency, key_id, plan_name } = orderRes.data;

      // 2. Open Razorpay Checkout modal if loaded
      if (window.Razorpay) {
        const options = {
          key: key_id,
          amount: amount,
          currency: currency || 'INR',
          name: 'HotelCRM Cloud',
          description: `${plan_name} - ${duration.duration_label}`,
          order_id: order_id,
          handler: async function (response) {
            // 3. Verify Payment
            await completeVerification(order_id, response.razorpay_payment_id, response.razorpay_signature, duration.id);
          },
          prefill: {
            name: 'Hotel Admin',
            email: 'admin@hotelcrm.com',
            contact: '9876543210',
          },
          theme: {
            color: '#6366f1',
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response) {
          setError(`Payment failed: ${response.error.description}`);
          setProcessingId(null);
        });
        rzp.open();
      } else {
        // Fallback for headless/development environment
        const fakePaymentId = `pay_sim_${Date.now()}`;
        const fakeSignature = 'test_signature_simulated';
        await completeVerification(order_id, fakePaymentId, fakeSignature, duration.id);
      }
    } catch (err) {
      setError(err.message || 'Payment initiation failed.');
      setProcessingId(null);
    }
  };

  const completeVerification = async (orderId, paymentId, signature, planDurationId) => {
    try {
      const res = await api.plans.verifyPayment({
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
        plan_duration_id: planDurationId,
      });

      if (res.success) {
        setSuccessMsg(`Plan activated! Valid till: ${res.data.plan_end_date}`);
        if (onPlanUpdated) onPlanUpdated();
      } else {
        setError(res.message || 'Payment verification failed.');
      }
    } catch (err) {
      setError(err.message || 'Payment verification failed on server.');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 text-xs">
        <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto mb-2" />
        Loading pricing & plan options...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Flexible Enterprise Pricing</span>
        </div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">Choose Your Hotel CRM Plan</h2>
        <p className="text-sm text-slate-400 mt-2">
          Unlock hotel property management, unlimited floor mapping, and multi-staff coordination with official Razorpay integration.
        </p>
      </div>

      {/* Notifications */}
      {error && (
        <div className="max-w-2xl mx-auto p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="max-w-2xl mx-auto p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.flatMap((plan) =>
          (plan.durations || []).map((duration) => {
            const isProcessing = processingId === duration.id;
            const isPopular = duration.duration === 'three_months' || duration.duration === 'one_year';

            return (
              <div
                key={duration.id}
                className={`glass-card rounded-2xl p-6 border flex flex-col justify-between transition-all relative ${
                  isPopular ? 'border-indigo-500/60 shadow-xl shadow-indigo-500/10' : 'border-slate-800'
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-indigo-500 to-amber-400 text-white shadow-md">
                    Most Popular
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                        {plan.name}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-0.5">{duration.duration_label}</h3>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                      <CreditCard className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Price */}
                  <div className="my-5 pb-5 border-b border-slate-800">
                    <span className="text-3xl font-extrabold text-white">₹{duration.price}</span>
                    <span className="text-xs text-slate-400 font-medium ml-1">/ {duration.duration_label}</span>
                  </div>

                  {/* Features list */}
                  <ul className="space-y-2.5 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        Manage up to <strong className="text-white">{duration.no_of_buildings} Hotel Properties</strong>
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Auto floor creation & isolated floor dropdowns</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Unlimited Room inventory & status management</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Multi-staff team roster & assignment</span>
                    </li>
                    {duration.features && (
                      <li className="flex items-center gap-2 text-indigo-300">
                        <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>{duration.features}</span>
                      </li>
                    )}
                  </ul>
                </div>

                {/* Buy Button */}
                <button
                  onClick={() => handleSubscribe(duration)}
                  disabled={isProcessing}
                  className={`mt-6 w-full py-3 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-lg ${
                    isPopular
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white shadow-indigo-600/30'
                      : 'bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white border border-slate-700/60'
                  } disabled:opacity-50`}
                >
                  {isProcessing ? (
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>Pay ₹{duration.price} with Razorpay</span>
                    </>
                  )}
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Razorpay Trust Badge */}
      <div className="text-center pt-6 text-xs text-slate-500 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>Secured by Razorpay Payment Gateway (Test Mode)</span>
      </div>
    </div>
  );
}
