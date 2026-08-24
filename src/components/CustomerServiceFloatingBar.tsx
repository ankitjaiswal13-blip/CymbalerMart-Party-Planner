import React from 'react';
import { Bot, MapPin, Tag, Sparkles } from 'lucide-react';

interface CustomerServiceFloatingBarProps {
  onOpenAssistant: () => void;
  onOpenNavigator: () => void;
  isChatOpen: boolean;
  clippedCouponCount: number;
  unpurchasedCount: number;
}

export const CustomerServiceFloatingBar: React.FC<CustomerServiceFloatingBarProps> = ({
  onOpenAssistant,
  onOpenNavigator,
  isChatOpen,
  clippedCouponCount,
  unpurchasedCount,
}) => {
  return (
    <div 
      id="customer-service-floating-bar"
      className="fixed bottom-4 right-4 z-40 flex items-center space-x-2.5 animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      {/* Store Aisle Navigator & Deals Button */}
      <button
        id="floating-store-navigator-btn"
        onClick={onOpenNavigator}
        title="Open In-Store Aisle Navigator & Digital Coupons"
        className="flex items-center space-x-2 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white font-semibold text-xs rounded-xl border border-slate-700 shadow-lg hover:border-cyan-500/50 transition cursor-pointer"
      >
        <div className="w-6 h-6 rounded-lg bg-cyan-500/20 flex items-center justify-center border border-cyan-500/40 text-cyan-400">
          <MapPin className="w-3.5 h-3.5" />
        </div>
        <span className="hidden sm:inline">Store Aisles & Deals</span>
        {clippedCouponCount > 0 && (
          <span className="bg-cyan-500 text-slate-950 px-1.5 py-0.5 rounded-md text-[10px] font-bold">
            {clippedCouponCount} clipped
          </span>
        )}
      </button>

      {/* CymbalMart Assistant Quick Button */}
      <button
        id="floating-cymbalmart-assistant-btn"
        onClick={onOpenAssistant}
        title="Open CymbalMart Assistant"
        className={`flex items-center space-x-2 px-4 py-2.5 font-bold text-xs rounded-xl border transition cursor-pointer shadow-lg ${
          isChatOpen
            ? 'bg-cyan-400 text-slate-950 border-cyan-300'
            : 'bg-slate-900 text-white hover:bg-slate-850 border-slate-700 hover:border-cyan-400'
        }`}
      >
        <div className="w-6 h-6 rounded-lg bg-cyan-500/20 flex items-center justify-center border border-cyan-500/40 text-cyan-400">
          <Bot className="w-3.5 h-3.5" />
        </div>
        <div className="text-left leading-tight">
          <div className="flex items-center gap-1.5">
            <span>CymbalMart Assistant</span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
            </span>
          </div>
          <div className="text-[9px] font-medium text-slate-400 normal-case hidden sm:block">
            Online • Ask anything
          </div>
        </div>
      </button>
    </div>
  );
};
