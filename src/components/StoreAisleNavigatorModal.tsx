import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Tag, 
  CheckCircle2, 
  Circle, 
  Sparkles, 
  Footprints, 
  ShoppingBag, 
  Percent, 
  ArrowRight,
  TrendingDown,
  Info,
  Check,
  Compass
} from 'lucide-react';
import { PartyPlan, ShoppingItem, DigitalCoupon, ItemCategory } from '../types';
import { formatCurrency } from '../utils/formatters';
import confetti from 'canvas-confetti';

interface StoreAisleNavigatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PartyPlan;
  onToggleItemPurchased: (id: string) => void;
  onApplyCouponDiscount?: (coupon: DigitalCoupon) => void;
  clippedCoupons: string[];
  onToggleClipCoupon: (couponId: string) => void;
}

const DEFAULT_DIGITAL_COUPONS: DigitalCoupon[] = [
  {
    id: 'coupon-1',
    title: '$3.50 OFF CymbalMart Select Meats',
    code: 'MEATFIESTA35',
    discountType: 'fixed',
    discountValue: 3.50,
    category: 'food_fresh',
    description: 'Save on any CymbalMart Select Marinated Steak, Chicken, or Ground Chuck (2 lbs+).',
    minimumSpend: 15,
    isClipped: false,
    expiresText: 'Expires in 3 days',
    badge: 'Member Hot Deal'
  },
  {
    id: 'coupon-2',
    title: 'Buy 2 Get 1 FREE Party Beverages',
    code: 'B2G1DRINKS',
    discountType: 'fixed',
    discountValue: 5.99,
    category: 'beverages',
    description: 'Buy two 12-packs of CymbalMart Sparkling Seltzers or Craft Sodas, get the 3rd free.',
    minimumSpend: 12,
    isClipped: false,
    expiresText: 'Expires this Sunday',
    badge: 'Drink Special'
  },
  {
    id: 'coupon-3',
    title: '20% OFF Fresh Bakery & Deli Trays',
    code: 'DELITRAY20',
    discountType: 'percent',
    discountValue: 20,
    category: 'food_fresh',
    description: 'Instant discount on artisan bread, tortilla chips, deli cheese boards & dips.',
    minimumSpend: 10,
    isClipped: false,
    expiresText: 'Store Digital Only',
    badge: 'Fresh Saver'
  },
  {
    id: 'coupon-4',
    title: '$4.00 OFF Party Tableware & Eco-Plates',
    code: 'CLEANUP4',
    discountType: 'fixed',
    discountValue: 4.00,
    category: 'tableware',
    description: 'Save on all compostable party cups, heavy-duty plates, and 3-ply napkins.',
    minimumSpend: 18,
    isClipped: false,
    expiresText: 'Limited Stock',
    badge: 'Host Essentials'
  },
  {
    id: 'coupon-5',
    title: 'FREE 10 lb Bag of Ice with $40+ Spend',
    code: 'FREEICE10',
    discountType: 'fixed',
    discountValue: 2.99,
    category: 'beverages',
    description: 'Automatically credited to beverage chilling cooler purchases.',
    minimumSpend: 40,
    isClipped: false,
    expiresText: 'Valid All Weekend',
    badge: 'Bonus Freebie'
  }
];

interface AisleConfig {
  aisleNumber: number;
  name: string;
  category: ItemCategory;
  color: string;
  bgLight: string;
  xPos: number; // percentage in floor plan
  yPos: number;
}

const STORE_AISLES: AisleConfig[] = [
  { aisleNumber: 1, name: 'Fresh Produce & Herbs', category: 'food_fresh', color: '#10B981', bgLight: '#ECFDF5', xPos: 12, yPos: 25 },
  { aisleNumber: 3, name: 'Deli, Bakery & Prepared Foods', category: 'food_fresh', color: '#F59E0B', bgLight: '#FEF3C7', xPos: 28, yPos: 25 },
  { aisleNumber: 5, name: 'Fresh Meat, Seafood & Plant Proteins', category: 'food_fresh', color: '#EF4444', bgLight: '#FEE2E2', xPos: 44, yPos: 25 },
  { aisleNumber: 6, name: 'Pantry, Tortillas, Salsas & Snacks', category: 'food_fresh', color: '#8B5CF6', bgLight: '#EDE9FE', xPos: 60, yPos: 25 },
  { aisleNumber: 8, name: 'Beverages, Mixers & Ice Station', category: 'beverages', color: '#06B6D4', bgLight: '#CFFAFE', xPos: 76, yPos: 25 },
  { aisleNumber: 12, name: 'Party Supplies, Cups & Tableware', category: 'tableware', color: '#EC4899', bgLight: '#FCE7F3', xPos: 44, yPos: 70 },
  { aisleNumber: 14, name: 'Decor, Ice Buckets & Entertainment', category: 'decor', color: '#6366F1', bgLight: '#EEF2FF', xPos: 68, yPos: 70 },
];

export const StoreAisleNavigatorModal: React.FC<StoreAisleNavigatorModalProps> = ({
  isOpen,
  onClose,
  plan,
  onToggleItemPurchased,
  clippedCoupons,
  onToggleClipCoupon
}) => {
  const [activeTab, setActiveTab] = useState<'navigator' | 'coupons'>('navigator');
  const [selectedAisle, setSelectedAisle] = useState<number>(1);
  const [isGuidedRouteActive, setIsGuidedRouteActive] = useState<boolean>(true);

  if (!isOpen) return null;

  // Map shopping items to aisles
  const getAisleForCategory = (category: ItemCategory): number => {
    switch (category) {
      case 'food_fresh': return 1;
      case 'beverages': return 8;
      case 'tableware': return 12;
      case 'decor': return 14;
      case 'entertainment': return 14;
      case 'equipment': return 12;
      default: return 6;
    }
  };

  const getItemsForAisle = (aisleNum: number) => {
    return plan.shoppingList.filter((item) => {
      // Check explicit aisle if present, or fallback to mapped category
      if (item.aisle) {
        if (item.aisle.includes(`${aisleNum}`)) return true;
      }
      return getAisleForCategory(item.category) === aisleNum;
    });
  };

  const activeAisleItems = getItemsForAisle(selectedAisle);
  const totalItemsCount = plan.shoppingList.length;
  const purchasedItemsCount = plan.shoppingList.filter((i) => i.purchased).length;
  const progressPct = totalItemsCount > 0 ? Math.round((purchasedItemsCount / totalItemsCount) * 100) : 0;

  // Calculate clipped coupon savings
  const totalClippedSavings = DEFAULT_DIGITAL_COUPONS
    .filter((c) => clippedCoupons.includes(c.id))
    .reduce((sum, c) => sum + c.discountValue, 0);

  const handleClip = (couponId: string) => {
    onToggleClipCoupon(couponId);
    try {
      confetti({
        particleCount: 35,
        spread: 50,
        origin: { y: 0.6 },
        colors: ['#4ECDC4', '#FFE66D', '#FF6B6B']
      });
    } catch (e) {}
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div 
        id="cymbalmart-store-navigator-modal"
        className="bg-[#111C35] border border-slate-700 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase bg-cyan-500/15 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">
                  Store Mode
                </span>
                <span className="text-xs font-medium text-cyan-400">CymbalMart Supercenter #104</span>
              </div>
              <h2 className="text-base sm:text-xl font-bold tracking-tight text-white">
                In-Store Aisle Navigator & Digital Coupons
              </h2>
            </div>
          </div>

          <button
            id="close-store-navigator-modal-btn"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center space-x-2">
            <button
              id="tab-btn-aisle-navigator"
              onClick={() => setActiveTab('navigator')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-tight transition cursor-pointer border flex items-center gap-2 ${
                activeTab === 'navigator'
                  ? 'bg-cyan-500/20 text-white border-cyan-500/50 shadow-sm'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-850'
              }`}
            >
              <Footprints className="w-4 h-4 text-cyan-400" />
              <span>Aisle-by-Aisle Route</span>
              <span className="px-1.5 py-0.2 bg-slate-900 text-slate-300 rounded text-[10px]">
                {totalItemsCount} items
              </span>
            </button>

            <button
              id="tab-btn-digital-coupons"
              onClick={() => setActiveTab('coupons')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-tight transition cursor-pointer border flex items-center gap-2 ${
                activeTab === 'coupons'
                  ? 'bg-cyan-500/20 text-white border-cyan-500/50 shadow-sm'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-850'
              }`}
            >
              <Tag className="w-4 h-4 text-cyan-400" />
              <span>Digital Coupons ({DEFAULT_DIGITAL_COUPONS.length})</span>
              {clippedCoupons.length > 0 && (
                <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.2 rounded text-[10px] font-bold">
                  {clippedCoupons.length} Clipped
                </span>
              )}
            </button>
          </div>

          {/* Quick Stat */}
          <div className="flex items-center gap-3 text-xs font-medium text-slate-300">
            <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
              <span className="text-slate-400">Cart Progress:</span>
              <span className="font-bold text-cyan-400">{purchasedItemsCount} / {totalItemsCount}</span>
              <span className="text-[10px] text-emerald-400 font-semibold">({progressPct}%)</span>
            </div>
            {totalClippedSavings > 0 && (
              <div className="flex items-center gap-1 bg-emerald-500/10 px-2.5 py-1.5 rounded-xl border border-emerald-500/30 text-emerald-300">
                <TrendingDown className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold">+${totalClippedSavings.toFixed(2)} Coupon Savings</span>
              </div>
            )}
          </div>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#111C35] space-y-6">
          
          {activeTab === 'navigator' ? (
            <div className="space-y-6">
              
              {/* Interactive Store Layout Map Visualizer */}
              <div className="bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-5 h-5 text-cyan-400" />
                    <h3 className="font-bold text-sm text-white uppercase tracking-tight">
                      CymbalMart Supercenter Floor Plan & Walking Path
                    </h3>
                  </div>
                  <span className="text-[11px] font-normal text-slate-400 hidden sm:inline">
                    Click any aisle to view matching party groceries
                  </span>
                </div>

                {/* 2D Interactive Aisle Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                  {STORE_AISLES.map((aisle) => {
                    const aisleItems = getItemsForAisle(aisle.aisleNumber);
                    const isSelected = selectedAisle === aisle.aisleNumber;
                    const aislePurchased = aisleItems.filter((i) => i.purchased).length;
                    const hasItems = aisleItems.length > 0;

                    return (
                      <button
                        key={aisle.aisleNumber}
                        id={`aisle-btn-${aisle.aisleNumber}`}
                        onClick={() => setSelectedAisle(aisle.aisleNumber)}
                        className={`p-3 rounded-xl border transition-all text-left flex flex-col justify-between min-h-[95px] cursor-pointer ${
                          isSelected
                            ? 'bg-slate-800 text-white border-cyan-500 shadow-sm'
                            : hasItems
                            ? 'bg-slate-950 hover:bg-slate-850 text-slate-300 border-slate-800 hover:border-slate-700'
                            : 'bg-slate-950/40 border-slate-900 text-slate-500 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span 
                            className="w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center border"
                            style={{
                              backgroundColor: isSelected ? '#0891b2' : '#1e293b',
                              color: isSelected ? '#ffffff' : '#38bdf8',
                              borderColor: isSelected ? '#06b6d4' : '#334155'
                            }}
                          >
                            #{aisle.aisleNumber}
                          </span>
                          {hasItems && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              isSelected ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-300'
                            }`}>
                              {aislePurchased}/{aisleItems.length}
                            </span>
                          )}
                        </div>

                        <div className="mt-2">
                          <div className={`text-xs font-semibold truncate leading-tight ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                            {aisle.name.split(',')[0]}
                          </div>
                          <div className={`text-[10px] font-normal ${isSelected ? 'text-cyan-300' : 'text-slate-500'}`}>
                            {hasItems ? `${aisleItems.length} item${aisleItems.length > 1 ? 's' : ''}` : 'No items'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Walking path hint */}
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-normal text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Footprints className="w-4 h-4 text-cyan-400" />
                    <span>Recommended Walking Direction: Entrance & Produce (Aisle 1) → Meats (Aisle 5) → Beverages (Aisle 8) → Party Supplies (Aisle 12)</span>
                  </div>
                  <span className="text-[11px] font-semibold bg-cyan-500/15 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">
                    Optimized 0-Backtrack Path
                  </span>
                </div>
              </div>

              {/* Selected Aisle Items Checklist */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-1 bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 rounded-lg text-xs font-semibold">
                      Aisle #{selectedAisle}
                    </span>
                    <h4 className="font-bold text-sm text-white uppercase tracking-tight">
                      {STORE_AISLES.find((a) => a.aisleNumber === selectedAisle)?.name || `Aisle ${selectedAisle}`}
                    </h4>
                  </div>
                  <span className="text-xs font-normal text-slate-400">
                    {activeAisleItems.length} {activeAisleItems.length === 1 ? 'Item' : 'Items'} in this section
                  </span>
                </div>

                {activeAisleItems.length === 0 ? (
                  <div className="p-8 text-center bg-slate-900/50 rounded-xl border border-dashed border-slate-800">
                    <p className="text-xs font-medium text-slate-400">No items from your current party plan in Aisle #{selectedAisle}.</p>
                    <p className="text-[11px] text-slate-500 mt-1">Select Aisle 1, 5, 6, 8, or 12 to see your ingredients and party supplies.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activeAisleItems.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => onToggleItemPurchased(item.id)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          item.purchased
                            ? 'bg-slate-950/60 border-slate-800 opacity-60'
                            : 'bg-slate-900 border-slate-800 hover:border-cyan-500/40'
                        }`}
                      >
                        <div className="flex items-center space-x-3 min-w-0">
                          <button 
                            type="button"
                            className="cursor-pointer text-slate-400"
                          >
                            {item.purchased ? (
                              <CheckCircle2 className="w-5 h-5 text-cyan-400" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-500" />
                            )}
                          </button>
                          
                          <div className="min-w-0">
                            <div className={`text-xs font-semibold truncate ${item.purchased ? 'line-through text-slate-500' : 'text-white'}`}>
                              {item.name}
                            </div>
                            <div className="text-[10px] font-normal text-slate-400">
                              Qty: {item.quantity} {item.unit} • {formatCurrency(item.actualPrice || item.estimatedPrice)}
                            </div>
                            {item.notes && (
                              <div className="text-[9px] font-medium text-cyan-400 truncate">
                                {item.notes}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold text-white">
                            {formatCurrency(item.actualPrice || item.estimatedPrice)}
                          </span>
                          <div className="text-[9px] font-semibold uppercase text-slate-400">
                            {item.priority === 'must_have' ? 'Essential' : 'Optional'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          ) : (
            /* Digital Coupons Tab */
            <div className="space-y-4">
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-lg">
                    %
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white uppercase">CymbalMart Member Digital Coupons</h4>
                    <p className="text-xs text-slate-400 font-normal">
                      Clip digital vouchers before checkout to automatically apply discounts to matching cart items.
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-medium text-slate-400">Total Clipped:</span>
                  <div className="text-lg font-bold text-cyan-400">{clippedCoupons.length} Coupons</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DEFAULT_DIGITAL_COUPONS.map((coupon) => {
                  const isClipped = clippedCoupons.includes(coupon.id);

                  return (
                    <div
                      key={coupon.id}
                      className={`p-4 rounded-xl border transition-all relative flex flex-col justify-between ${
                        isClipped
                          ? 'bg-slate-900 border-cyan-500/50 shadow-sm'
                          : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="bg-cyan-500/15 text-cyan-300 text-[10px] font-semibold uppercase px-2 py-0.5 rounded border border-cyan-500/30">
                            {coupon.badge}
                          </span>
                          <span className="text-[10px] font-normal text-slate-400">
                            {coupon.expiresText}
                          </span>
                        </div>

                        <h5 className="font-bold text-sm text-white leading-tight">
                          {coupon.title}
                        </h5>
                        <p className="text-xs text-slate-300 font-normal mt-1 leading-relaxed">
                          {coupon.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                        <div className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-1 rounded border border-slate-800">
                          CODE: {coupon.code}
                        </div>

                        <button
                          id={`clip-coupon-${coupon.id}-btn`}
                          onClick={() => handleClip(coupon.id)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase transition cursor-pointer border flex items-center gap-1.5 ${
                            isClipped
                              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-sm'
                              : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 border-cyan-400 font-bold'
                          }`}
                        >
                          {isClipped ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Clipped</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Clip Coupon</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between flex-wrap gap-2">
          <div className="text-xs font-normal text-slate-400">
            Showing in-store navigation mapped to <span className="font-bold text-cyan-400">{plan.shoppingList.length} items</span> across 7 departments.
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold uppercase rounded-lg border border-slate-700 hover:border-slate-600 transition cursor-pointer"
          >
            Done Navigating
          </button>
        </div>

      </div>
    </div>
  );
};
