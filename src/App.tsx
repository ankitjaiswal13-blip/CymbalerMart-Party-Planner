import React, { useState, useEffect } from 'react';
import { 
  Header 
} from './components/Header';
import { 
  CUJStepperBar 
} from './components/CUJStepperBar';
import { 
  CheckoutModal 
} from './components/CheckoutModal';
import { 
  StoreAisleNavigatorModal 
} from './components/StoreAisleNavigatorModal';
import { 
  CustomerServiceFloatingBar 
} from './components/CustomerServiceFloatingBar';
import { 
  PartySummaryCard 
} from './components/PartySummaryCard';
import { 
  SmartCalculationsCard 
} from './components/SmartCalculationsCard';
import { 
  ShoppingListView 
} from './components/ShoppingListView';
import { 
  BudgetAnalytics 
} from './components/BudgetAnalytics';
import { 
  MenuTimelineView 
} from './components/MenuTimelineView';
import { 
  PartyCreatorModal 
} from './components/PartyCreatorModal';
import { 
  PresetTemplatesModal 
} from './components/PresetTemplatesModal';
import { 
  AddItemModal 
} from './components/AddItemModal';
import { 
  AgentChatDrawer 
} from './components/AgentChatDrawer';
import { 
  ShareExportModal 
} from './components/ShareExportModal';
import { 
  PartyPlan, 
  PartyPlannerRequest, 
  ShoppingItem, 
  PresetPartyTemplate,
  CUJTaskStep,
  CheckoutOrder
} from './types';
import { 
  INITIAL_DEFAULT_PLAN 
} from './data/presets';
import { 
  Bot, 
  Sparkles, 
  PartyPopper,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { calculateCheckoutPricing, optimizeShoppingListForBudget } from './utils/pricing';

const STORAGE_KEY = 'cymbalmart_party_planner_plan_v3';

export default function App() {
  const [plan, setPlan] = useState<PartyPlan>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading saved party plan:', e);
    }
    return INITIAL_DEFAULT_PLAN;
  });

  const [currentCUJStep, setCurrentCUJStep] = useState<CUJTaskStep>('review');
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAdjustingGuests, setIsAdjustingGuests] = useState(false);
  const [isAutoAligning, setIsAutoAligning] = useState(false);
  const [clippedCoupons, setClippedCoupons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cymbalmart_clipped_coupons');
      return saved ? JSON.parse(saved) : ['coupon-1'];
    } catch (e) {
      return ['coupon-1'];
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync clipped coupons
  useEffect(() => {
    try {
      localStorage.setItem('cymbalmart_clipped_coupons', JSON.stringify(clippedCoupons));
    } catch (e) {}
  }, [clippedCoupons]);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    } catch (e) {
      console.error('Error saving plan to localStorage:', e);
    }
  }, [plan]);

  const handleToggleClipCoupon = (couponId: string) => {
    setClippedCoupons((prev) => {
      const exists = prev.includes(couponId);
      if (exists) {
        showToast('Coupon unclipped from your cart.');
        return prev.filter((id) => id !== couponId);
      } else {
        showToast('🎉 Digital coupon clipped to your cart!');
        return [...prev, couponId];
      }
    });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const totalEstimatedCost = plan.shoppingList.reduce(
    (sum, item) => sum + (item.actualPrice !== undefined ? item.actualPrice : item.estimatedPrice),
    0
  );

  const appliedBrandSavings = plan.shoppingList
    .filter((i) => i.cymbalMartBrandAlternative?.isApplied)
    .reduce((acc, i) => acc + (i.cymbalMartBrandAlternative?.savings || 0), 0);

  // Generate new party plan with Gemini
  const handleGeneratePlan = async (req: PartyPlannerRequest) => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });

      const data = await response.json();
      if (data.success && data.plan) {
        setPlan(data.plan);
        setIsCreatorOpen(false);
        setCurrentCUJStep('review');
        showToast(`🎉 "${data.plan.title}" generated for CymbalMart shopping!`);
      } else {
        throw new Error(data.error || 'Failed to generate plan');
      }
    } catch (err: any) {
      console.error('Generation error:', err);
      showToast(`Error: ${err.message || 'Could not reach party planner agent'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Auto-Align Budget AI Action (Task 2 & Checkout)
  const handleAutoAlignBudget = async () => {
    setIsAutoAligning(true);
    try {
      let alignedList = plan.shoppingList;
      let summaryMsg = '';

      try {
        const response = await fetch('/api/plan/auto-align-budget', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            plan,
            targetBudget: plan.budgetLimit,
          }),
        });

        const data = await response.json();
        if (data.success && data.shoppingList) {
          alignedList = data.shoppingList;
          summaryMsg = data.optimizationSummary || data.message || '';
        }
      } catch (networkErr) {
        console.warn('Network auto-align failed, using local pricing optimizer:', networkErr);
      }

      // Guarantee final checkout total <= budgetLimit
      const optimization = optimizeShoppingListForBudget(alignedList, plan.budgetLimit);
      setPlan((prev) => ({
        ...prev,
        shoppingList: optimization.shoppingList,
      }));

      const finalCost = optimization.shoppingList.reduce(
        (sum, it) => sum + (it.actualPrice !== undefined ? it.actualPrice : it.estimatedPrice),
        0
      );
      const finalPrice = calculateCheckoutPricing(finalCost, plan.budgetLimit);
      showToast(
        summaryMsg ||
        `✨ Cart aligned! Final checkout total: $${finalPrice.finalTotal.toFixed(2)} (within $${plan.budgetLimit.toFixed(2)} cap)`
      );

      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#4ECDC4', '#FFE66D', '#FF6B6B']
        });
      } catch (e) {}
    } catch (err: any) {
      console.error('Auto-align error:', err);
      const optimization = optimizeShoppingListForBudget(plan.shoppingList, plan.budgetLimit);
      setPlan((prev) => ({
        ...prev,
        shoppingList: optimization.shoppingList,
      }));
      showToast(`✨ Budget aligned within $${plan.budgetLimit.toFixed(2)} cap!`);
    } finally {
      setIsAutoAligning(false);
    }
  };

  // 1-Click Apply all CymbalMart Select Brand Swaps
  const handleApplyAllBrandSwaps = () => {
    let savedTotal = 0;
    setPlan((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.map((item) => {
        if (item.cymbalMartBrandAlternative && !item.cymbalMartBrandAlternative.isApplied) {
          savedTotal += item.cymbalMartBrandAlternative.savings;
          return {
            ...item,
            name: item.cymbalMartBrandAlternative.name,
            estimatedPrice: item.cymbalMartBrandAlternative.estimatedPrice,
            notes: (item.notes ? `${item.notes} • ` : '') + `CymbalMart Select (Saved $${item.cymbalMartBrandAlternative.savings.toFixed(2)})`,
            cymbalMartBrandAlternative: {
              ...item.cymbalMartBrandAlternative,
              isApplied: true,
            },
          };
        }
        return item;
      }),
    }));

    if (savedTotal > 0) {
      showToast(`⚡ Applied CymbalMart Select swaps! Total saved: +$${savedTotal.toFixed(2)}`);
      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#4ECDC4', '#FFE66D']
        });
      } catch (e) {}
    } else {
      showToast('All available CymbalMart Select swaps are already active.');
    }
  };

  // Adjust guest headcount
  const handleAdjustGuests = async (newCount: number) => {
    setIsAdjustingGuests(true);
    try {
      const response = await fetch('/api/plan/adjust-guests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          newGuestCount: newCount,
        }),
      });

      const data = await response.json();
      if (data.success && data.shoppingList) {
        setPlan((prev) => ({
          ...prev,
          guestCount: newCount,
          calculations: data.calculations || prev.calculations,
          shoppingList: data.shoppingList.map((item: any) => ({
            ...item,
            purchased: prev.shoppingList.find((i) => i.id === item.id)?.purchased || false,
          })),
        }));
        showToast(`Guest count adjusted to ${newCount}. Quantities recalculated!`);
      } else {
        // Fallback proportional calculation
        const scale = newCount / plan.guestCount;
        setPlan((prev) => ({
          ...prev,
          guestCount: newCount,
          shoppingList: prev.shoppingList.map((item) => {
            const isSingleItem = item.unit === 'pack' && item.quantity === 1 && (item.category === 'decor' || item.category === 'equipment');
            const scaledQty = isSingleItem ? item.quantity : Math.round(item.quantity * scale * 10) / 10;
            const scaledPrice = isSingleItem ? item.estimatedPrice : Math.round(item.estimatedPrice * scale * 100) / 100;
            return {
              ...item,
              quantity: Math.max(1, scaledQty),
              estimatedPrice: Math.max(1, scaledPrice),
            };
          }),
        }));
        showToast(`Guest count updated to ${newCount}.`);
      }
    } catch (err) {
      console.error('Adjust guest count error:', err);
      const scale = newCount / plan.guestCount;
      setPlan((prev) => ({
        ...prev,
        guestCount: newCount,
        shoppingList: prev.shoppingList.map((item) => ({
          ...item,
          quantity: Math.max(1, Math.round(item.quantity * scale * 10) / 10),
          estimatedPrice: Math.max(1, Math.round(item.estimatedPrice * scale * 100) / 100),
        })),
      }));
      showToast(`Guest count updated to ${newCount}.`);
    } finally {
      setIsAdjustingGuests(false);
    }
  };

  // Toggle Item Purchased
  const handleTogglePurchased = (id: string) => {
    setPlan((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.map((item) =>
        item.id === id ? { ...item, purchased: !item.purchased } : item
      ),
    }));
  };

  // Delete Item
  const handleDeleteItem = (id: string) => {
    setPlan((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.filter((item) => item.id !== id),
    }));
  };

  // Update Item
  const handleUpdateItem = (updated: ShoppingItem) => {
    setPlan((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.map((item) =>
        item.id === updated.id ? updated : item
      ),
    }));
  };

  // Add Item
  const handleAddItem = (newItem: Omit<ShoppingItem, 'id' | 'purchased'>) => {
    const item: ShoppingItem = {
      ...newItem,
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      purchased: false,
    };
    setPlan((prev) => ({
      ...prev,
      shoppingList: [item, ...prev.shoppingList],
    }));
    showToast(`Added "${item.name}" to shopping list!`);
  };

  // Bulk Scale Food & Beverage Quantities with Auto-Recalculate
  const handleScaleFoodQuantities = (factor: number) => {
    setPlan((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.map((item) => {
        // Only scale perishable food and beverages, not single equipment
        if (item.category === 'decor' || item.category === 'equipment') {
          return item;
        }
        const newQty = Math.max(0.5, Math.round(item.quantity * factor * 10) / 10);
        const unitPrice = item.quantity > 0 ? (item.estimatedPrice / item.quantity) : item.estimatedPrice;
        const newPrice = Math.max(0.5, Math.round(unitPrice * newQty * 100) / 100);

        let newActual = item.actualPrice;
        if (item.actualPrice !== undefined && item.quantity > 0) {
          const unitActual = item.actualPrice / item.quantity;
          newActual = Math.round(unitActual * newQty * 100) / 100;
        }

        return {
          ...item,
          quantity: newQty,
          estimatedPrice: newPrice,
          actualPrice: newActual
        };
      })
    }));
    showToast(`Scaled food & drink portions by ${(factor > 1 ? '+' : '') + Math.round((factor - 1) * 100)}%. Budget recalculating!`);
  };

  // Bulk mark all purchased
  const handleMarkAllPurchased = () => {
    setPlan((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.map((item) => ({ ...item, purchased: true })),
    }));
    showToast('All items marked as purchased!');
  };

  // Bulk uncheck all
  const handleUncheckAll = () => {
    setPlan((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.map((item) => ({ ...item, purchased: false })),
    }));
    showToast('Reset all items to pending.');
  };

  // Select Preset Template
  const handleSelectTemplate = async (template: PresetPartyTemplate) => {
    setIsTemplatesOpen(false);
    await handleGeneratePlan({
      occasion: template.occasion,
      theme: template.theme,
      guestCount: template.guestCount,
      durationHours: template.durationHours,
      budgetLimit: template.budgetLimit,
      dietaryPreferences: template.dietaryPreferences,
      vibe: template.vibe,
      venue: template.venue,
      notes: template.description,
    });
  };

  const handleStepSelect = (step: CUJTaskStep) => {
    setCurrentCUJStep(step);
    if (step === 'define') {
      setIsCreatorOpen(true);
    } else if (step === 'refine_checkout') {
      setIsCheckoutOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#111C35] text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 pb-20">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-xl border border-slate-700 flex items-center space-x-3 text-sm font-medium animate-in fade-in slide-in-from-bottom-5 duration-200 max-w-md">
          <PartyPopper className="w-5 h-5 text-cyan-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header */}
      <Header
        plan={plan}
        onOpenNewPartyModal={() => setIsCreatorOpen(true)}
        onOpenTemplatesModal={() => setIsTemplatesOpen(true)}
        onOpenShareModal={() => setIsShareOpen(true)}
        onOpenCheckoutModal={() => setIsCheckoutOpen(true)}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
        isChatOpen={isChatOpen}
      />

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        
        {/* CUJ Stepper Ribbon */}
        <CUJStepperBar
          currentStep={currentCUJStep}
          onSelectStep={handleStepSelect}
          guestCount={plan.guestCount}
          budgetLimit={plan.budgetLimit}
          totalCost={totalEstimatedCost}
          itemCount={plan.shoppingList.length}
          onOpenDefineModal={() => setIsCreatorOpen(true)}
          onOpenCheckoutModal={() => setIsCheckoutOpen(true)}
          onAutoAlignBudget={handleAutoAlignBudget}
          isAutoAligning={isAutoAligning}
        />

        {/* Party Overview & Metrics */}
        <PartySummaryCard
          plan={plan}
          onAdjustGuests={handleAdjustGuests}
          onEditPlanMetadata={() => setIsCreatorOpen(true)}
          isAdjustingGuests={isAdjustingGuests}
        />

        {/* Smart Catering & Quantity Math Breakdown */}
        <SmartCalculationsCard
          calculations={plan.calculations}
          guestCount={plan.guestCount}
          durationHours={plan.durationHours}
        />

        {/* Core Shopping List View */}
        <ShoppingListView
          items={plan.shoppingList}
          plan={plan}
          onTogglePurchased={handleTogglePurchased}
          onDeleteItem={handleDeleteItem}
          onUpdateItem={handleUpdateItem}
          onOpenAddItemModal={() => setIsAddItemOpen(true)}
          onMarkAllPurchased={handleMarkAllPurchased}
          onUncheckAll={handleUncheckAll}
          onOpenNavigator={() => setIsNavigatorOpen(true)}
          onScaleFoodQuantities={handleScaleFoodQuantities}
          onAutoAlignBudget={handleAutoAlignBudget}
          onApplyAllBrandSwaps={handleApplyAllBrandSwaps}
        />

        {/* Budget & Store Intelligence Bar with Auto-Align */}
        <BudgetAnalytics 
          plan={plan}
          onAutoAlignBudget={handleAutoAlignBudget}
          isAutoAligning={isAutoAligning}
          onApplyAllBrandSwaps={handleApplyAllBrandSwaps}
        />

        {/* Menu & Host Timeline Prep View */}
        <MenuTimelineView
          menu={plan.menu}
          timeline={plan.timeline}
        />

      </main>

      {/* Customer Service Floating Bar */}
      <CustomerServiceFloatingBar
        onOpenAssistant={() => setIsChatOpen(!isChatOpen)}
        onOpenNavigator={() => setIsNavigatorOpen(true)}
        isChatOpen={isChatOpen}
        clippedCouponCount={clippedCoupons.length}
        unpurchasedCount={plan.shoppingList.filter((i) => !i.purchased).length}
      />

      {/* Modals & Drawers */}
      <PartyCreatorModal
        isOpen={isCreatorOpen}
        onClose={() => setIsCreatorOpen(false)}
        onGeneratePlan={handleGeneratePlan}
        isGenerating={isGenerating}
      />

      <PresetTemplatesModal
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />

      <AddItemModal
        isOpen={isAddItemOpen}
        onClose={() => setIsAddItemOpen(false)}
        onAddItem={handleAddItem}
      />

      <ShareExportModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        plan={plan}
      />

      <StoreAisleNavigatorModal
        isOpen={isNavigatorOpen}
        onClose={() => setIsNavigatorOpen(false)}
        plan={plan}
        onToggleItemPurchased={handleTogglePurchased}
        clippedCoupons={clippedCoupons}
        onToggleClipCoupon={handleToggleClipCoupon}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        plan={plan}
        totalCost={totalEstimatedCost}
        cymbalMartSavings={appliedBrandSavings}
        onAutoAlignBudget={handleAutoAlignBudget}
        isAutoAligning={isAutoAligning}
      />

      <AgentChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        plan={plan}
        onAddSuggestedItem={handleAddItem}
      />

    </div>
  );
}
