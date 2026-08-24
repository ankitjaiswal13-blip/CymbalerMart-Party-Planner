import React from 'react';
import { 
  Sparkles, 
  PlusCircle, 
  Layers, 
  Share2, 
  Bot, 
  ShoppingBag, 
  CheckCircle2 
} from 'lucide-react';
import { PartyPlan } from '../types';
import { formatCurrency } from '../utils/formatters';

interface HeaderProps {
  plan: PartyPlan;
  onOpenNewPartyModal: () => void;
  onOpenTemplatesModal: () => void;
  onOpenShareModal: () => void;
  onOpenCheckoutModal: () => void;
  onToggleChat: () => void;
  isChatOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  plan,
  onOpenNewPartyModal,
  onOpenTemplatesModal,
  onOpenShareModal,
  onOpenCheckoutModal,
  onToggleChat,
  isChatOpen,
}) => {
  const totalItems = plan.shoppingList.length;
  const purchasedCount = plan.shoppingList.filter((i) => i.purchased).length;
  const progressPercent = totalItems > 0 ? Math.round((purchasedCount / totalItems) * 100) : 0;
  
  const estimatedTotal = plan.shoppingList.reduce(
    (sum, item) => sum + (item.actualPrice !== undefined ? item.actualPrice : item.estimatedPrice),
    0
  );

  return (
    <header id="main-header" className="sticky top-0 z-30 bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-800 shadow-lg shadow-black/20 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 border border-cyan-400/30 shadow-md shadow-cyan-500/20 flex items-center justify-center text-white font-extrabold text-lg tracking-wider">
              C!
            </div>
            <div>
              <div className="flex items-center space-x-2.5">
                <span className="font-extrabold text-white text-xl sm:text-2xl tracking-tight uppercase">
                  CYMBAL<span className="text-cyan-400">MART</span> <span className="text-slate-400 text-sm sm:text-base font-semibold">PLANNER</span>
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  <Sparkles className="w-3 h-3 mr-1 text-cyan-400" />
                  AI Agent
                </span>
              </div>
              <p className="text-xs font-medium text-slate-400 hidden sm:block">
                Smart Event Supply & Budget Optimization Engine
              </p>
            </div>
          </div>

          {/* Quick Stats Bar in Header */}
          <div className="hidden lg:flex items-center space-x-6 bg-slate-900/80 border border-slate-800 rounded-xl px-5 py-2 text-sm shadow-inner">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Cart Progress</div>
              <div className="flex items-center space-x-1.5 font-semibold text-xs text-slate-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>{purchasedCount}/{totalItems} items ({progressPercent}%)</span>
              </div>
            </div>

            <div className="w-24 bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
              <div 
                className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total / Budget</div>
              <div className="font-bold text-xs">
                <span className={estimatedTotal > plan.budgetLimit ? 'text-rose-400' : 'text-cyan-300'}>
                  {formatCurrency(estimatedTotal)}
                </span>
                <span className="text-slate-500 font-normal text-[11px] ml-1">
                  / {formatCurrency(plan.budgetLimit)}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-2.5">
            <button
              id="btn-open-templates"
              onClick={onOpenTemplatesModal}
              className="inline-flex items-center px-3 py-2 text-xs font-semibold text-slate-300 bg-slate-800/80 hover:bg-slate-700 hover:text-white border border-slate-700 rounded-xl transition-all cursor-pointer shadow-sm"
              title="Explore CymbalMart Party Kits"
            >
              <Layers className="w-4 h-4 sm:mr-1.5 text-cyan-400" />
              <span className="hidden sm:inline">Party Kits</span>
            </button>

            <button
              id="btn-plan-new-party"
              onClick={onOpenNewPartyModal}
              className="inline-flex items-center px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-xl transition-all cursor-pointer shadow-md shadow-cyan-600/25 border border-cyan-400/30"
            >
              <PlusCircle className="w-4 h-4 sm:mr-1 text-cyan-200" />
              <span className="hidden sm:inline">New Event</span>
            </button>

            <button
              id="btn-header-checkout"
              onClick={onOpenCheckoutModal}
              className="inline-flex items-center px-3.5 py-2 text-xs font-bold text-slate-900 bg-cyan-400 hover:bg-cyan-300 rounded-xl transition-all cursor-pointer shadow-md shadow-cyan-400/20"
            >
              <ShoppingBag className="w-4 h-4 sm:mr-1 text-slate-900" />
              <span>Checkout</span>
            </button>

            <button
              id="btn-toggle-agent-chat"
              onClick={onToggleChat}
              title="Chat with CymbalMart Assistant"
              className={`relative inline-flex items-center px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                isChatOpen
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border-slate-700'
              }`}
            >
              <Bot className="w-4 h-4 sm:mr-1.5 text-cyan-400" />
              <span className="hidden sm:inline">Assistant</span>
              <span className="flex h-2 w-2 relative ml-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
              </span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
