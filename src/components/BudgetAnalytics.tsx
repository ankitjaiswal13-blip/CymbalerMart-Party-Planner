import React from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Store, 
  PieChart, 
  CheckCircle2, 
  AlertTriangle,
  ArrowDownRight,
  ShoppingBag,
  Sparkles,
  Zap,
  Tag
} from 'lucide-react';
import { ShoppingItem, PartyPlan } from '../types';
import { formatCurrency, CATEGORY_LABELS } from '../utils/formatters';
import { calculateCheckoutPricing } from '../utils/pricing';

interface BudgetAnalyticsProps {
  plan: PartyPlan;
  onAutoAlignBudget?: () => void;
  isAutoAligning?: boolean;
  onApplyAllBrandSwaps?: () => void;
}

export const BudgetAnalytics: React.FC<BudgetAnalyticsProps> = ({ 
  plan, 
  onAutoAlignBudget, 
  isAutoAligning = false,
  onApplyAllBrandSwaps
}) => {
  const items = plan.shoppingList;

  // Calculate totals
  const estimatedTotal = items.reduce((sum, item) => sum + item.estimatedPrice, 0);
  const actualOrEstimatedTotal = items.reduce(
    (sum, item) => sum + (item.actualPrice !== undefined ? item.actualPrice : item.estimatedPrice),
    0
  );
  const totalActualSpent = items
    .filter((item) => item.actualPrice !== undefined)
    .reduce((sum, item) => sum + (item.actualPrice || 0), 0);

  const budgetLimit = plan.budgetLimit;
  const pricing = calculateCheckoutPricing(actualOrEstimatedTotal, budgetLimit);
  const isOverBudget = pricing.isOverBudget;
  const diff = pricing.budgetDiff;

  // Calculate CymbalMart Potential & Applied Savings
  const availableSwaps = items.filter((i) => i.cymbalMartBrandAlternative && !i.cymbalMartBrandAlternative.isApplied);
  const potentialSwapSavings = availableSwaps.reduce((acc, i) => acc + (i.cymbalMartBrandAlternative?.savings || 0), 0);
  const appliedSwaps = items.filter((i) => i.cymbalMartBrandAlternative?.isApplied);
  const appliedSwapSavings = appliedSwaps.reduce((acc, i) => acc + (i.cymbalMartBrandAlternative?.savings || 0), 0);

  // Breakdown by Store
  const storeMap: Record<string, { count: number; total: number }> = {};
  items.forEach((item) => {
    const store = item.storeRecommended || 'Unassigned Store';
    if (!storeMap[store]) storeMap[store] = { count: 0, total: 0 };
    storeMap[store].count += 1;
    storeMap[store].total += item.actualPrice !== undefined ? item.actualPrice : item.estimatedPrice;
  });

  const storeBreakdown = Object.entries(storeMap)
    .map(([store, data]) => ({ store, ...data }))
    .sort((a, b) => b.total - a.total);

  // Breakdown by Category
  const categoryMap: Record<string, { count: number; total: number }> = {};
  items.forEach((item) => {
    const catLabel = CATEGORY_LABELS[item.category]?.label || 'Other';
    if (!categoryMap[catLabel]) categoryMap[catLabel] = { count: 0, total: 0 };
    categoryMap[catLabel].count += 1;
    categoryMap[catLabel].total += item.actualPrice !== undefined ? item.actualPrice : item.estimatedPrice;
  });

  const categoryBreakdown = Object.entries(categoryMap)
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.total - a.total);

  const budgetPercentUsed = Math.min(100, Math.round((actualOrEstimatedTotal / budgetLimit) * 100));

  return (
    <div id="budget-analytics-section" className="bg-[#111C35] rounded-2xl border border-slate-800 shadow-xl shadow-slate-950/40 p-5 sm:p-7 mb-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-800 gap-3">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shadow-sm">
            <DollarSign className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-cyan-500/15 text-cyan-300 text-[10px] font-bold uppercase px-2 py-0.5 rounded border border-cyan-500/30">
                CUJ Task 2
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                Review List & Budget Alignment
              </h2>
            </div>
            <p className="text-xs font-normal text-slate-400 mt-0.5">
              Align items with total budget limit & CymbalMart brand swaps.
            </p>
          </div>
        </div>

        {/* Budget Status Badge & Auto-Align CTA */}
        <div className="flex flex-wrap items-center gap-2">
          {isOverBudget ? (
            <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
              <AlertTriangle className="w-3.5 h-3.5 mr-1 stroke-[2.5]" />
              {formatCurrency(Math.abs(diff))} Over Cap
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1 stroke-[2.5]" />
              {formatCurrency(diff)} Under Cap
            </span>
          )}

          {onAutoAlignBudget && (
            <button
              id="analytics-auto-align-btn"
              onClick={onAutoAlignBudget}
              disabled={isAutoAligning}
              className="inline-flex items-center px-3.5 py-1 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1" />
              {isAutoAligning ? 'AI Aligning...' : 'AI Auto-Align'}
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar & High Level Cards */}
      <div className="mt-5 space-y-4">
        
        {/* Progress Bar */}
        <div>
          <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
            <span>Budget Allocation: {formatCurrency(actualOrEstimatedTotal)} of {formatCurrency(budgetLimit)}</span>
            <span>{budgetPercentUsed}% Used</span>
          </div>
          <div className="w-full bg-slate-900 border border-slate-800 rounded-full h-3.5 overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOverBudget ? 'bg-rose-500' : budgetPercentUsed > 85 ? 'bg-amber-400' : 'bg-cyan-400'
              }`}
              style={{ width: `${Math.min(100, budgetPercentUsed)}%` }}
            />
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
          
          <div className="bg-slate-900/80 rounded-xl p-3.5 border border-slate-800">
            <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Target Budget Cap</div>
            <div className="text-xl font-bold text-white mt-0.5">
              {formatCurrency(budgetLimit)}
            </div>
            <div className="text-[11px] font-normal text-slate-400 mt-1">
              Host cap for {plan.guestCount} guests
            </div>
          </div>

          <div className="bg-slate-900/80 rounded-xl p-3.5 border border-slate-800">
            <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Est. Shopping Total</div>
            <div className={`text-xl font-bold mt-0.5 ${isOverBudget ? 'text-rose-400' : 'text-white'}`}>
              {formatCurrency(actualOrEstimatedTotal)}
            </div>
            <div className="text-[11px] font-normal text-slate-400 mt-1">
              Across {items.length} items
            </div>
          </div>

          <div className="bg-slate-900/80 rounded-xl p-3.5 border border-slate-800">
            <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Cost Per Guest</div>
            <div className="text-xl font-bold text-cyan-300 mt-0.5">
              {formatCurrency(actualOrEstimatedTotal / Math.max(1, plan.guestCount))}
            </div>
            <div className="text-[11px] font-normal text-slate-400 mt-1">
              For {plan.durationHours}-hour event
            </div>
          </div>

          <div className="bg-slate-900/80 rounded-xl p-3.5 border border-slate-800">
            <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Brand Savings</div>
            <div className="text-xl font-bold text-emerald-400 mt-0.5 flex items-center justify-between">
              <span>{formatCurrency(appliedSwapSavings)}</span>
              {availableSwaps.length > 0 && onApplyAllBrandSwaps && (
                <button
                  type="button"
                  onClick={onApplyAllBrandSwaps}
                  className="text-[9px] font-semibold uppercase bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30 cursor-pointer"
                  title="Apply all CymbalMart Select swaps"
                >
                  Save +${potentialSwapSavings.toFixed(2)}
                </button>
              )}
            </div>
            <div className="text-[11px] font-normal text-slate-400 mt-1">
              {appliedSwaps.length} CymbalMart Select items
            </div>
          </div>

        </div>

      </div>

      {/* Grid: Store Breakdown + Department Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 pt-5 border-t border-slate-800">
        
        {/* Store Distribution */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-sm font-bold text-white tracking-tight">
            <Store className="w-4 h-4 text-cyan-400" />
            <span>Store Routing & Spend Split</span>
          </div>

          <div className="space-y-2.5">
            {storeBreakdown.map(({ store, count, total }) => {
              const pct = actualOrEstimatedTotal > 0 ? Math.round((total / actualOrEstimatedTotal) * 100) : 0;
              return (
                <div key={store} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1.5">
                    <span className="truncate max-w-[200px]">{store}</span>
                    <span className="font-bold text-white">{formatCurrency(total)} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-cyan-400 h-full rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[10px] font-normal text-slate-500 mt-1">
                    {count} {count === 1 ? 'item' : 'items'} to buy here
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-sm font-bold text-white tracking-tight">
            <PieChart className="w-4 h-4 text-blue-400" />
            <span>Spend by Department</span>
          </div>

          <div className="space-y-2.5">
            {categoryBreakdown.map(({ category, count, total }) => {
              const pct = actualOrEstimatedTotal > 0 ? Math.round((total / actualOrEstimatedTotal) * 100) : 0;
              return (
                <div key={category} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1.5">
                    <span>{category}</span>
                    <span className="font-bold text-white">{formatCurrency(total)} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-blue-400 h-full rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[10px] font-normal text-slate-500 mt-1">
                    {count} {count === 1 ? 'item' : 'items'} in this department
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
