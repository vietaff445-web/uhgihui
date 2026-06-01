import { useState } from 'react';
import { BillingSettings } from '../types';
import { CreditCard, Sparkles, Plus, Check, ShieldAlert, Award } from 'lucide-react';

interface BillingSettingsCompProps {
  billing: BillingSettings;
  onTopUpCredits: (amount: number) => void;
  onUpgradePlan: (plan: string) => void;
}

export default function BillingSettingsComp({ 
  billing, 
  onTopUpCredits, 
  onUpgradePlan 
}: BillingSettingsCompProps) {
  // Mock top-up selections
  const topUpOptions = [
    { credits: 500, price: '$5', desc: 'Starter refill packet' },
    { credits: 1500, price: '$12', desc: 'Popular refill packet' },
    { credits: 5000, price: '$35', desc: 'Heavy designer packet' },
  ];

  // Mock billing history
  const history = [
    { date: '28/05/2026', desc: 'Monthly subscription - Pro Plan', amount: '$29.00', status: 'Success' },
    { date: '15/05/2026', desc: 'Credit refill - 1,500 priority credits', amount: '$12.00', status: 'Success' },
    { date: '28/04/2026', desc: 'Monthly subscription - Pro Plan', amount: '$29.00', status: 'Success' },
  ];

  const [topUpLoading, setTopUpLoading] = useState<number | null>(null);

  const handleRefill = (credits: number, index: number) => {
    setTopUpLoading(index);
    setTimeout(() => {
      onTopUpCredits(credits);
      setTopUpLoading(null);
      alert(`Success! Refilled account balance with ${credits.toLocaleString()} premium priority credits!`);
    }, 1000);
  };

  return (
    <div id="billing-viewport" className="flex-1 overflow-y-auto bg-[#09090c] p-8 md:p-12 text-slate-100 font-sans">
      
      {/* Tab contexts */}
      <div className="flex items-center gap-2 text-xs text-yellow-500 font-mono tracking-widest uppercase mb-1">
        <span>Account Configuration</span>
        <span>/</span>
        <span>User & Billing Settings</span>
      </div>

      <div className="mb-8">
        <h2 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-2.5">
          User & Billing Settings <span className="text-2xl">💳</span>
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Manage your subscription plans, account parameters, and credit balances.
        </p>
      </div>

      {/* Grid workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12">
        
        {/* Left column current plan + billing packages */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* SUBSCRIPTION PLAN STATE CARD */}
          <div className="bg-[#101015] border border-slate-800/80 rounded-2xl p-6 space-y-4 bento-glow-purple">
            <div className="flex justify-between items-center pb-3 border-b border-slate-900">
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-5 h-5 text-purple-400" />
                <h3 className="text-sm font-semibold text-white tracking-wide">Current Plan</h3>
              </div>
              <span className="text-[10px] font-mono tracking-widest font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2.5 py-0.5 rounded uppercase">
                {billing.plan}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Subscribed Plan</p>
                <p className="text-sm font-semibold text-white mt-1 uppercase tracking-wide">{billing.plan}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Payment Method</p>
                <p className="text-sm font-semibold text-white mt-1">{billing.paymentMethod}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Next Auto Renewal</p>
                <p className="text-sm font-semibold text-white mt-1">{billing.nextRenewal}</p>
              </div>
            </div>

            <div className="flex gap-3 pt-3 border-t border-slate-900">
              <button
                onClick={() => onUpgradePlan('enterprise')}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Upgrade to Enterprise Limit
              </button>
              <button
                onClick={() => {
                  alert("Your plan has been cancelled and will lock on next renewal date.");
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 text-xs rounded-xl"
              >
                Cancel Subscription
              </button>
            </div>
          </div>

          {/* PURCHASE TOP UPS */}
          <div className="bg-[#101015] border border-slate-800/80 rounded-2xl p-6 space-y-4 bento-glow-gold">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-909">
              <Sparkles className="w-5 h-5 text-yellow-500 animate-pulse" />
              <h3 className="text-sm font-semibold text-white tracking-wide">Purchase Priority Credits Refills</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {topUpOptions.map((opt, i) => (
                <div
                  key={i}
                  className="bg-[#0c0c11] border border-slate-850 p-4 rounded-xl flex flex-col justify-between h-40 hover:border-yellow-500/30 transition-all duration-300"
                >
                  <div>
                    <h4 className="text-xs font-mono font-bold text-yellow-500 bg-yellow-500/5 px-2 py-0.5 rounded-lg border border-yellow-500/10 inline-block">
                      +{opt.credits.toLocaleString()} Credits
                    </h4>
                    <p className="text-sm font-bold text-white mt-3">{opt.price}</p>
                    <p className="text-[11px] text-slate-500 mt-1">{opt.desc}</p>
                  </div>

                  <button
                    onClick={() => handleRefill(opt.credits, i)}
                    disabled={topUpLoading !== null}
                    className="w-full mt-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-[#07070a] text-xs font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1 transition-all"
                  >
                    {topUpLoading === i ? 'Synthesizing...' : <><Plus className="w-3.5 h-3.5" /> Refill credits</>}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column balance tracking + History */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Active Balance card */}
          <div className="bg-[#111116] border border-slate-800 rounded-2xl p-6 text-center space-y-3 bento-glow-blue">
            <p className="text-xs uppercase font-mono text-slate-500 tracking-wider">Your Balance Pool</p>
            <p className="text-4xl font-bold font-display text-white">{billing.credits.toLocaleString()} <span className="text-xs text-indigo-400 font-mono tracking-wide uppercase">Credits</span></p>
            <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-blue-500 h-full"
                style={{ width: `${(billing.credits / billing.maxCredits) * 100}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-500 font-sans">
              Credits are consumed automatically upon synthesizing videos (50cr) or voiceovers (10cr).
            </p>
          </div>

          {/* Billing Transaction Log history list */}
          <div className="bg-[#101015]/80 border border-slate-805 rounded-2xl p-6 space-y-3 h-[240px]">
            <h4 className="text-xs font-mono uppercase text-slate-400 font-semibold tracking-wider">Payment Transactions Logs</h4>
            <div className="space-y-2 overflow-y-auto max-h-[160px] pr-1">
              {history.map((log, i) => (
                <div key={i} className="flex justify-between items-start text-xs border-b border-slate-905 pb-2 text-slate-300">
                  <div>
                    <p className="font-semibold text-white truncate max-w-[170px]">{log.desc}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{log.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-white">{log.amount}</p>
                    <p className="text-[10px] text-emerald-400 font-mono uppercase">{log.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
