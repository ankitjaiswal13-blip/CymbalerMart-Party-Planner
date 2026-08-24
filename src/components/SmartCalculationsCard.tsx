import React, { useState } from 'react';
import { 
  Calculator, 
  Wine, 
  Utensils, 
  Snowflake, 
  Layers, 
  HelpCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { QuantityBreakdown } from '../types';

interface SmartCalculationsCardProps {
  calculations: QuantityBreakdown;
  guestCount: number;
  durationHours: number;
}

export const SmartCalculationsCard: React.FC<SmartCalculationsCardProps> = ({
  calculations,
  guestCount,
  durationHours,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  if (!calculations) return null;

  return (
    <div id="smart-calculations-card" className="bg-[#111C35] rounded-2xl border border-slate-800 shadow-xl shadow-slate-950/40 p-5 sm:p-6 mb-6">
      
      <div className="flex items-center justify-between cursor-pointer select-none" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shadow-sm">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2 tracking-tight">
              Smart Catering & Quantity Rules
              <span className="text-xs font-normal text-slate-400 hidden sm:inline">
                (Automated for {guestCount} guests over {durationHours} hrs)
              </span>
            </h2>
          </div>
        </div>

        <button 
          className="text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 rounded-xl p-2 cursor-pointer transition"
          aria-label="Toggle Calculations"
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {isExpanded && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5 pt-4 border-t border-slate-800">
          
          {/* Drinks Formula */}
          <div className="bg-slate-900/70 rounded-xl p-4 border border-slate-800 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
            <div className="flex items-center space-x-2 text-cyan-300 font-bold text-xs uppercase tracking-wider mb-2">
              <Wine className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Beverage Formula</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              {calculations.drinkFormula}
            </p>
          </div>

          {/* Food Portions Formula */}
          <div className="bg-slate-900/70 rounded-xl p-4 border border-slate-800 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
            <div className="flex items-center space-x-2 text-blue-300 font-bold text-xs uppercase tracking-wider mb-2">
              <Utensils className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Food & Protein Rule</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              {calculations.foodFormula}
            </p>
          </div>

          {/* Ice Calculation */}
          <div className="bg-slate-900/70 rounded-xl p-4 border border-slate-800 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
            <div className="flex items-center space-x-2 text-cyan-300 font-bold text-xs uppercase tracking-wider mb-2">
              <Snowflake className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Ice Chilling Ratio</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              {calculations.iceFormula}
            </p>
          </div>

          {/* Tableware & Disposables */}
          <div className="bg-slate-900/70 rounded-xl p-4 border border-slate-800 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
            <div className="flex items-center space-x-2 text-indigo-300 font-bold text-xs uppercase tracking-wider mb-2">
              <Layers className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Plates & Tableware</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              {calculations.platesNapkinsFormula}
            </p>
          </div>

        </div>
      )}

    </div>
  );
};
