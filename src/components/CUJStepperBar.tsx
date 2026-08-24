import React from 'react';
import { Sparkles, DollarSign, ShoppingBag, CheckCircle2, ChevronRight, Sliders, ArrowRight } from 'lucide-react';
import { CUJTaskStep } from '../types';
import { calculateCheckoutPricing } from '../utils/pricing';

interface CUJStepperBarProps {
  currentStep: CUJTaskStep;
  onSelectStep: (step: CUJTaskStep) => void;
  guestCount: number;
  budgetLimit: number;
  totalCost: number;
  itemCount: number;
  onOpenDefineModal: () => void;
  onOpenCheckoutModal: () => void;
  onAutoAlignBudget: () => void;
  isAutoAligning?: boolean;
}

export const CUJStepperBar: React.FC<CUJStepperBarProps> = ({
  currentStep,
  onSelectStep,
  guestCount,
  budgetLimit,
  totalCost,
  itemCount,
  onOpenDefineModal,
  onOpenCheckoutModal,
  onAutoAlignBudget,
  isAutoAligning = false,
}) => {
  const { finalTotal, isOverBudget, budgetDiff } = calculateCheckoutPricing(totalCost, budgetLimit);
  const isBudgetAligned = !isOverBudget;

  return (
    <div id="cuj-stepper-container" className="bg-[#111C35] border border-slate-800 rounded-2xl p-5 shadow-xl shadow-slate-950/40 mb-6">
      {/* CUJ Goal Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-lg shadow-sm">
            Event Workflow
          </span>
          <span className="text-xs text-slate-300 hidden sm:inline font-medium">
            <strong className="text-white">Goal:</strong> Convert party intent into a curated, budget-conscious CymbalMart shopping list.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
            isBudgetAligned 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
              : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
          }`}>
            {isBudgetAligned ? `✓ Aligned (Final $${finalTotal.toFixed(2)} / $${budgetLimit.toFixed(2)})` : `⚠ Over Budget by +$${budgetDiff.toFixed(2)}`}
          </span>
        </div>
      </div>

      {/* 3 Interactive CUJ Tasks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* TASK 1: Define Event */}
        <div
          id="cuj-step-1"
          onClick={() => onSelectStep('define')}
          className={`cursor-pointer rounded-xl border p-4 transition-all flex flex-col justify-between ${
            currentStep === 'define'
              ? 'bg-slate-800/90 border-cyan-500/60 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/30'
              : 'bg-slate-900/60 hover:bg-slate-800/50 border-slate-800'
          }`}
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <span className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center ${
                currentStep === 'define' ? 'bg-cyan-500 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}>
                1
              </span>
              <div>
                <h4 className="text-sm font-bold text-white leading-tight">Define Event</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Party, Theme, Headcount, Requests</p>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-300 pt-3 border-t border-slate-800">
            <span className="font-medium text-slate-400">{guestCount} Guests • Custom Vibe</span>
            <button
              id="cuj-edit-define-btn"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDefineModal();
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-800 text-cyan-300 hover:text-white hover:bg-slate-700 border border-slate-700 transition-colors text-[11px] font-semibold"
            >
              Edit Details
            </button>
          </div>
        </div>

        {/* TASK 2: Review List */}
        <div
          id="cuj-step-2"
          onClick={() => onSelectStep('review')}
          className={`cursor-pointer rounded-xl border p-4 transition-all flex flex-col justify-between ${
            currentStep === 'review'
              ? 'bg-slate-800/90 border-cyan-500/60 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/30'
              : 'bg-slate-900/60 hover:bg-slate-800/50 border-slate-800'
          }`}
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <span className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center ${
                currentStep === 'review' ? 'bg-cyan-500 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}>
                2
              </span>
              <div>
                <h4 className="text-sm font-bold text-white leading-tight">Review & Align List</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Portion Math & Budget Balance</p>
              </div>
            </div>
            {isBudgetAligned ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <span className="animate-pulse text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded-full">Action</span>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-300 pt-3 border-t border-slate-800">
            <span className="font-medium text-slate-400">{itemCount} Items • ${totalCost.toFixed(2)}</span>
            {!isBudgetAligned ? (
              <button
                id="cuj-auto-align-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onAutoAlignBudget();
                }}
                disabled={isAutoAligning}
                className="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-600 text-white transition-colors text-[11px] font-bold flex items-center gap-1 shadow-sm"
              >
                <Sparkles className="w-3 h-3" />
                {isAutoAligning ? 'Aligning...' : 'Auto-Align'}
              </button>
            ) : (
              <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                Aligned
              </span>
            )}
          </div>
        </div>

        {/* TASK 3: Refine & Checkout */}
        <div
          id="cuj-step-3"
          onClick={() => onSelectStep('refine_checkout')}
          className={`cursor-pointer rounded-xl border p-4 transition-all flex flex-col justify-between ${
            currentStep === 'refine_checkout'
              ? 'bg-slate-800/90 border-cyan-500/60 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/30'
              : 'bg-slate-900/60 hover:bg-slate-800/50 border-slate-800'
          }`}
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <span className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center ${
                currentStep === 'refine_checkout' ? 'bg-cyan-500 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}>
                3
              </span>
              <div>
                <h4 className="text-sm font-bold text-white leading-tight">
                  Refine & Checkout
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Swaps, Constraints & 1-Click Order
                </p>
              </div>
            </div>
            <ShoppingBag className="w-4 h-4 text-cyan-400" />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-300 pt-3 border-t border-slate-800">
            <span className="font-medium text-slate-400">CymbalMart Curbside / Express</span>
            <button
              id="cuj-checkout-btn"
              onClick={(e) => {
                e.stopPropagation();
                onOpenCheckoutModal();
              }}
              className="px-3 py-1 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition-all text-[11px] font-bold flex items-center gap-1 shadow-md shadow-cyan-400/20"
            >
              Checkout <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
