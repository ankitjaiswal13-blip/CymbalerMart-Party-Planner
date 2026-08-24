import React, { useState } from 'react';
import { 
  Users, 
  Clock, 
  DollarSign, 
  MapPin, 
  Sparkles, 
  Lightbulb, 
  ChevronDown, 
  ChevronUp, 
  RefreshCw,
  Edit3
} from 'lucide-react';
import { PartyPlan } from '../types';
import { formatCurrency } from '../utils/formatters';

interface PartySummaryCardProps {
  plan: PartyPlan;
  onAdjustGuests: (newCount: number) => Promise<void>;
  onEditPlanMetadata: () => void;
  isAdjustingGuests: boolean;
}

export const PartySummaryCard: React.FC<PartySummaryCardProps> = ({
  plan,
  onAdjustGuests,
  onEditPlanMetadata,
  isAdjustingGuests,
}) => {
  const [showTips, setShowTips] = useState(true);
  const [customGuestInput, setCustomGuestInput] = useState<number | null>(null);

  const handleQuickAdjust = (delta: number) => {
    const nextCount = Math.min(100, Math.max(2, plan.guestCount + delta));
    if (nextCount !== plan.guestCount) {
      onAdjustGuests(nextCount);
    }
  };

  const handleCustomGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customGuestInput && customGuestInput >= 2 && customGuestInput <= 100 && customGuestInput !== plan.guestCount) {
      onAdjustGuests(customGuestInput);
      setCustomGuestInput(null);
    }
  };

  return (
    <div id="party-summary-card" className="bg-[#111C35] rounded-2xl border border-slate-800 shadow-xl shadow-slate-950/40 overflow-hidden mb-6">
      
      {/* Top Banner with Theme and Key Details */}
      <div className="bg-gradient-to-b from-[#131F3B] to-[#111C35] p-6 sm:p-7 text-white relative">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                {plan.occasion}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase bg-blue-500/15 text-blue-300 border border-blue-500/30">
                {plan.vibe}
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              {plan.title}
              <button
                onClick={onEditPlanMetadata}
                className="bg-slate-800 hover:bg-slate-700 text-cyan-300 hover:text-white p-1.5 rounded-xl border border-slate-700 transition cursor-pointer text-xs flex items-center gap-1 font-semibold"
                title="Edit Plan Details"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </h1>
            
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-normal">
              {plan.summary}
            </p>
          </div>

          {/* Metric Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-row items-center gap-3">
            
            {/* Guest Count with Live Adjuster */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 shadow-sm min-w-[140px]">
              <div className="flex items-center justify-between text-[10px] uppercase font-bold text-slate-400 mb-1.5 tracking-wider">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-cyan-400" />
                  Guests
                </span>
                {isAdjustingGuests && (
                  <RefreshCw className="w-3 h-3 text-cyan-400 animate-spin" />
                )}
              </div>

              <div className="flex items-center justify-between">
                <button
                  id="btn-decrease-guests"
                  onClick={() => handleQuickAdjust(-2)}
                  disabled={plan.guestCount <= 2 || isAdjustingGuests}
                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-center font-bold text-sm disabled:opacity-30 cursor-pointer transition-colors"
                >
                  -
                </button>
                <span className="text-xl font-extrabold text-white px-1">
                  {plan.guestCount}
                </span>
                <button
                  id="btn-increase-guests"
                  onClick={() => handleQuickAdjust(2)}
                  disabled={plan.guestCount >= 100 || isAdjustingGuests}
                  className="w-7 h-7 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center font-bold text-sm disabled:opacity-30 cursor-pointer transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Duration */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 shadow-sm min-w-[110px]">
              <div className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 flex items-center gap-1 tracking-wider">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                Duration
              </div>
              <div className="text-lg font-bold text-white">
                {plan.durationHours} hrs
              </div>
            </div>

            {/* Budget Limit */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 shadow-sm min-w-[120px]">
              <div className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 flex items-center gap-1 tracking-wider">
                <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
                Target Budget
              </div>
              <div className="text-lg font-bold text-cyan-300">
                {formatCurrency(plan.budgetLimit)}
              </div>
            </div>

            {/* Venue */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 shadow-sm min-w-[120px]">
              <div className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 flex items-center gap-1 tracking-wider">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                Venue
              </div>
              <div className="text-sm font-bold text-white truncate max-w-[130px]" title={plan.venue}>
                {plan.venue}
              </div>
            </div>

          </div>

        </div>

        {/* Dietary tags */}
        {plan.dietaryPreferences && plan.dietaryPreferences.length > 0 && (
          <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 font-semibold uppercase tracking-wider text-[11px]">Dietary / Preferences:</span>
            {plan.dietaryPreferences.map((pref, i) => (
              <span key={i} className="bg-cyan-500/10 text-cyan-300 px-3 py-0.5 rounded-full font-medium border border-cyan-500/25">
                {pref}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Collapsible Host Golden Tips */}
      {plan.keyTips && plan.keyTips.length > 0 && (
        <div className="bg-[#0D1527] border-t border-slate-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5 text-white font-bold text-xs uppercase tracking-wider">
              <div className="w-6 h-6 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                <Lightbulb className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <span>Host Pro-Tips & Shortcuts</span>
            </div>
            <button
              onClick={() => setShowTips(!showTips)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 px-3 py-1 rounded-xl transition text-xs flex items-center gap-1.5 font-medium cursor-pointer"
            >
              <span>{showTips ? 'Hide' : 'Show Tips'}</span>
              {showTips ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {showTips && (
            <ul className="mt-3.5 grid sm:grid-cols-2 gap-3 text-xs text-slate-300 leading-relaxed">
              {plan.keyTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                  <span className="font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px]">
                    {idx + 1}
                  </span>
                  <span className="text-slate-300 font-normal">{tip}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

    </div>
  );
};
