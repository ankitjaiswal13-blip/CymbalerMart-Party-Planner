import React, { useState } from 'react';
import { 
  X, 
  ShoppingBag, 
  Truck, 
  Car, 
  Smartphone, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Calendar, 
  Download, 
  Share2, 
  Clock, 
  Sparkles,
  ArrowRight,
  Printer,
  ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PartyPlan, CheckoutOrder } from '../types';
import { calculateCheckoutPricing } from '../utils/pricing';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PartyPlan;
  totalCost: number;
  cymbalMartSavings: number;
  onOrderPlaced?: (order: CheckoutOrder) => void;
  onAutoAlignBudget?: () => void;
  isAutoAligning?: boolean;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  plan,
  totalCost,
  cymbalMartSavings,
  onOrderPlaced,
  onAutoAlignBudget,
  isAutoAligning = false,
}) => {
  const [fulfillmentType, setFulfillmentType] = useState<'curbside_pickup' | 'express_delivery' | 'instore_scan'>('curbside_pickup');
  const [timeSlot, setTimeSlot] = useState('Today • 4:00 PM - 5:00 PM (Recommended)');
  const [allowSubstitutions, setAllowSubstitutions] = useState(true);
  const [phoneOrEmail, setPhoneOrEmail] = useState('host.party@example.com');
  const [dietaryConfirmed, setDietaryConfirmed] = useState(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<CheckoutOrder | null>(null);
  const [smsSent, setSmsSent] = useState(false);

  if (!isOpen) return null;

  const pricing = calculateCheckoutPricing(totalCost, plan.budgetLimit);
  const { subtotal, discount: memberPerkDiscount, tax: estimatedTax, finalTotal, isOverBudget, budgetDiff } = pricing;

  const handlePlaceOrder = () => {
    if (isOverBudget) return;
    setIsPlacingOrder(true);
    setTimeout(() => {
      const newOrder: CheckoutOrder = {
        orderId: `CYMBAL-PRTY-${Math.floor(100000 + Math.random() * 900000)}`,
        fulfillmentType,
        timeSlot,
        addressOrStore: plan.storeLocation || 'CymbalMart Supercenter #104 (Westside)',
        allowSubstitutions,
        memberSavings: cymbalMartSavings + memberPerkDiscount,
        subtotal: totalCost,
        tax: estimatedTax,
        total: finalTotal,
        itemCount: plan.shoppingList.length,
        timestamp: new Date().toISOString(),
        status: 'confirmed',
      };

      setConfirmedOrder(newOrder);
      setIsPlacingOrder(false);
      if (onOrderPlaced) onOrderPlaced(newOrder);

      // Trigger party confetti!
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#FF6B6B', '#4ECDC4', '#FFE66D', '#2D3436']
        });
      } catch (e) {
        // Fallback if confetti fails
      }
    }, 900);
  };

  const handleDownloadCalendar = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//CymbalMart//Party Planner Agent//EN
BEGIN:VEVENT
SUMMARY:${plan.title} - CymbalMart Pickup & Party
DESCRIPTION:Party for ${plan.guestCount} guests at ${plan.venue}. Fulfillment: ${fulfillmentType}. Store: ${plan.storeLocation || 'CymbalMart Supercenter #104'}.
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `CymbalMart-Party-${plan.id}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div 
        id="cymbal-checkout-modal" 
        className="bg-[#111C35] border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl shadow-slate-950 overflow-hidden my-auto"
      >
        {/* Modal Header */}
        <div className="bg-slate-900 border-b border-slate-800 p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-cyan-500/15 text-cyan-300 text-[10px] font-bold uppercase px-2 py-0.5 rounded border border-cyan-500/30">
                  CUJ Task 3
                </span>
                <h3 className="text-lg font-bold text-white">
                  {confirmedOrder ? 'Order Confirmed & Plan Finalized!' : 'Refine & CymbalMart Checkout'}
                </h3>
              </div>
              <p className="text-xs font-normal text-slate-400 mt-0.5">
                {confirmedOrder ? 'Your shopping list is reserved and ready' : 'Adjust constraints, choose fulfillment & place order'}
              </p>
            </div>
          </div>
          <button
            id="close-checkout-modal-btn"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-200">
          {!confirmedOrder ? (
            <>
              {/* Budget Warning Banner if Final Total exceeds Budget Cap */}
              {isOverBudget && (
                <div 
                  id="checkout-over-budget-warning"
                  className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-in fade-in duration-200"
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-slate-300">
                      <div className="font-bold text-rose-300 text-sm uppercase tracking-wide flex items-center gap-1.5">
                        <span>⚠ Over Budget by +${budgetDiff.toFixed(2)}</span>
                      </div>
                      <p className="mt-1 font-normal leading-relaxed text-slate-300">
                        The final payable total (<strong className="text-white">${finalTotal.toFixed(2)}</strong> after discounts and 8.25% sales tax) exceeds your <strong className="text-white">${plan.budgetLimit.toFixed(2)}</strong> host budget cap by <strong className="text-rose-300">+${budgetDiff.toFixed(2)}</strong>. Order placement is locked until the cart is within budget.
                      </p>
                    </div>
                  </div>
                  {onAutoAlignBudget && (
                    <button
                      type="button"
                      id="checkout-auto-align-btn"
                      onClick={onAutoAlignBudget}
                      disabled={isAutoAligning}
                      className="shrink-0 px-3.5 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isAutoAligning ? 'Aligning...' : 'Auto-Align List'}
                    </button>
                  )}
                </div>
              )}

              {/* Step 1: Constraint Verification */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  1. Constraint & Special Request Checks
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                    <span className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                      Dietary Preferences: {plan.dietaryPreferences.join(', ') || 'Standard balanced menu'}
                    </span>
                    <span className="text-[10px] font-semibold uppercase bg-cyan-500/15 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">
                      Verified
                    </span>
                  </div>

                  {plan.specialRequests && (
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                      <span className="flex items-center gap-2 text-xs truncate max-w-[80%] text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                        Special Requests: {plan.specialRequests}
                      </span>
                      <span className="text-[10px] font-semibold uppercase bg-cyan-500/15 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">
                        Included
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                    <span className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                      Portion Sizing for {plan.guestCount} Guests ({plan.durationHours} hrs duration)
                    </span>
                    <span className="text-[10px] font-semibold uppercase bg-cyan-500/15 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">
                      Calculated
                    </span>
                  </div>
                </div>
              </div>

              {/* Step 2: Choose Fulfillment Method */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Car className="w-4 h-4 text-cyan-400" />
                  2. Select Fulfillment Method
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Curbside Pickup */}
                  <div
                    onClick={() => setFulfillmentType('curbside_pickup')}
                    className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                      fulfillmentType === 'curbside_pickup'
                        ? 'bg-cyan-500/15 border-cyan-400 shadow-md shadow-cyan-950/50'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <Car className={`w-5 h-5 mb-2 ${fulfillmentType === 'curbside_pickup' ? 'text-cyan-300' : 'text-slate-400'}`} />
                    <div className="font-bold text-xs text-white">1-Hour Curbside</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Westside Supercenter #104</div>
                    <div className="mt-2 text-[10px] font-semibold uppercase bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/25 inline-block">
                      Free Pickup
                    </div>
                  </div>

                  {/* Express Delivery */}
                  <div
                    onClick={() => setFulfillmentType('express_delivery')}
                    className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                      fulfillmentType === 'express_delivery'
                        ? 'bg-cyan-500/15 border-cyan-400 shadow-md shadow-cyan-950/50'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <Truck className={`w-5 h-5 mb-2 ${fulfillmentType === 'express_delivery' ? 'text-cyan-300' : 'text-slate-400'}`} />
                    <div className="font-bold text-xs text-white">Express Delivery</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">2-Hour Window to Door</div>
                    <div className="mt-2 text-[10px] font-semibold uppercase bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/25 inline-block">
                      Free for Members
                    </div>
                  </div>

                  {/* In-Store Navigator */}
                  <div
                    onClick={() => setFulfillmentType('instore_scan')}
                    className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                      fulfillmentType === 'instore_scan'
                        ? 'bg-cyan-500/15 border-cyan-400 shadow-md shadow-cyan-950/50'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <Smartphone className={`w-5 h-5 mb-2 ${fulfillmentType === 'instore_scan' ? 'text-cyan-300' : 'text-slate-400'}`} />
                    <div className="font-bold text-xs text-white">Aisle Navigation</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Digital In-Store Route
                    </div>
                    <div className="mt-2 text-[10px] font-semibold uppercase bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/25 inline-block">
                      Self-Shop Mode
                    </div>
                  </div>
                </div>
              </div>

              {/* Time Slot & Preferences */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
                  <label className="font-semibold block text-slate-300 mb-1.5">Time Slot / Schedule</label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 font-medium text-xs text-white outline-none focus:ring-1 focus:ring-cyan-400"
                  >
                    <option className="bg-slate-900">Today • 4:00 PM - 5:00 PM (Recommended)</option>
                    <option className="bg-slate-900">Tomorrow • 10:00 AM - 11:00 AM</option>
                    <option className="bg-slate-900">Party Day Morning • 8:30 AM - 9:30 AM</option>
                  </select>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
                  <label className="font-semibold block text-slate-300 mb-1.5">Host Contact (SMS / Email)</label>
                  <input
                    type="text"
                    value={phoneOrEmail}
                    onChange={(e) => setPhoneOrEmail(e.target.value)}
                    placeholder="Mobile number or email"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 font-medium text-xs text-white outline-none focus:ring-1 focus:ring-cyan-400 placeholder:text-slate-500"
                  />
                </div>
              </div>

              {/* Substitution Rule */}
              <div className="flex items-center gap-3 bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
                <input
                  type="checkbox"
                  id="sub-rule"
                  checked={allowSubstitutions}
                  onChange={(e) => setAllowSubstitutions(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 text-cyan-500 focus:ring-0 cursor-pointer bg-slate-950"
                />
                <label htmlFor="sub-rule" className="text-xs font-normal text-slate-300 cursor-pointer">
                  Allow automatic <strong className="text-cyan-300 font-semibold">CymbalMart Select</strong> equivalent swaps if any brand item is out of stock (Locks in extra savings).
                </label>
              </div>

              {/* Pricing & Savings Breakdown */}
              <div className="bg-slate-950/90 text-white rounded-xl p-4 border border-slate-800 space-y-2.5">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Shopping Items Subtotal ({plan.shoppingList.length} items):</span>
                  <span className="font-semibold text-white">${subtotal.toFixed(2)}</span>
                </div>
                {cymbalMartSavings > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-cyan-400">
                    <span>CymbalMart Select Brand Savings:</span>
                    <span>-${cymbalMartSavings.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs font-semibold text-cyan-300">
                  <span>CymbalMart Party Host Perk Discount:</span>
                  <span>-${memberPerkDiscount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Estimated Sales Tax (8.25%):</span>
                  <span>${estimatedTax.toFixed(2)}</span>
                </div>
                <div className="pt-3 border-t border-slate-800 flex justify-between items-center">
                  <div>
                    <span className="text-xs uppercase font-bold tracking-wider text-slate-400">Final Payable Total:</span>
                    <div className="mt-1">
                      {isOverBudget ? (
                        <span className="text-[11px] text-rose-300 font-bold bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 rounded inline-block">
                          ⚠ OVER BUDGET by +${budgetDiff.toFixed(2)} (Cap: ${plan.budgetLimit.toFixed(2)})
                        </span>
                      ) : (
                        <span className="text-[11px] text-emerald-400 font-semibold">
                          Budget Cap: ${plan.budgetLimit.toFixed(2)} (✓ Under Budget by ${budgetDiff.toFixed(2)})
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={`text-2xl font-extrabold ${isOverBudget ? 'text-rose-400' : 'text-cyan-300'}`}>
                    ${finalTotal.toFixed(2)}
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Order Confirmation View */
            <div className="space-y-5 text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mx-auto shadow-lg shadow-cyan-950/40">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <span className="bg-cyan-500/15 text-cyan-300 text-xs font-bold uppercase px-3 py-1 rounded-full border border-cyan-500/30">
                  Order #{confirmedOrder.orderId}
                </span>
                <h3 className="text-2xl font-bold text-white mt-3">
                  Party Plan Finalized & Reserved!
                </h3>
                <p className="text-xs font-normal text-slate-400 mt-1 max-w-md mx-auto">
                  Your curated shopping list for <strong className="text-white">{plan.title}</strong> has been scheduled for {confirmedOrder.timeSlot} at <strong className="text-white">{confirmedOrder.addressOrStore}</strong>.
                </p>
              </div>

              {/* Barcode representation */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 max-w-sm mx-auto shadow-md">
                <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
                  CymbalMart Curbside / Pickup Pass
                </div>
                <div className="flex justify-center items-center gap-1 h-12 bg-slate-950 p-2 rounded border border-slate-800">
                  {[4, 2, 6, 1, 3, 5, 2, 7, 2, 4, 1, 6, 3, 2, 8, 3, 4, 2, 6].map((h, i) => (
                    <div key={i} className="bg-cyan-400 w-1" style={{ height: `${h * 4 + 10}px` }}></div>
                  ))}
                </div>
                <div className="text-xs font-mono font-bold mt-2 text-cyan-300">
                  {confirmedOrder.orderId}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
                <button
                  id="add-calendar-btn"
                  onClick={handleDownloadCalendar}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  Add to Calendar (.ics)
                </button>

                <button
                  id="send-sms-btn"
                  onClick={() => setSmsSent(true)}
                  disabled={smsSent}
                  className="px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Share2 className="w-4 h-4" />
                  {smsSent ? '✓ Sent to Mobile' : 'Send SMS Pick-List'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-900 border-t border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
          {!confirmedOrder ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 font-semibold text-xs text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Back to Review
              </button>
              <button
                id="finalize-place-order-btn"
                type="button"
                onClick={handlePlaceOrder}
                disabled={isPlacingOrder || isOverBudget}
                className={`px-6 py-2.5 rounded-lg font-bold text-sm uppercase tracking-wide transition-all flex items-center gap-2 ${
                  isOverBudget
                    ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-60'
                    : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-md shadow-cyan-950/50 cursor-pointer'
                }`}
                title={isOverBudget ? `Cannot place order: final total ($${finalTotal.toFixed(2)}) exceeds $${plan.budgetLimit.toFixed(2)} budget cap` : undefined}
              >
                {isPlacingOrder ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    Finalizing & Reserving...
                  </>
                ) : isOverBudget ? (
                  <>
                    <AlertCircle className="w-4 h-4" />
                    Place Order & Finalize Plan (Over Budget)
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Place Order & Finalize Plan
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              id="done-checkout-btn"
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-sm uppercase tracking-wide transition-colors cursor-pointer"
            >
              Return to Party Dashboard
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
