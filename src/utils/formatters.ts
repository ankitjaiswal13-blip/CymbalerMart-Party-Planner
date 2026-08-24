import { ItemCategory, PartyPlan, ShoppingItem } from '../types';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

export const CATEGORY_LABELS: Record<ItemCategory, { label: string; icon: string; color: string; bg: string; border: string }> = {
  food_fresh: {
    label: 'Food & Fresh Groceries',
    icon: 'Apple',
    color: 'text-[#2D3436]',
    bg: 'bg-[#4ECDC4]/20',
    border: 'border-[#4ECDC4]'
  },
  beverages: {
    label: 'Beverages & Bar',
    icon: 'Wine',
    color: 'text-[#2D3436]',
    bg: 'bg-[#FFE66D]/40',
    border: 'border-[#FFE66D]'
  },
  tableware: {
    label: 'Tableware & Disposables',
    icon: 'UtensilsCrossed',
    color: 'text-[#2D3436]',
    bg: 'bg-[#4ECDC4]/15',
    border: 'border-[#4ECDC4]/60'
  },
  decor: {
    label: 'Decor, Theme & Lighting',
    icon: 'Sparkles',
    color: 'text-[#2D3436]',
    bg: 'bg-[#FF6B6B]/20',
    border: 'border-[#FF6B6B]'
  },
  entertainment: {
    label: 'Activities & Party Favors',
    icon: 'PartyPopper',
    color: 'text-[#2D3436]',
    bg: 'bg-[#FFD93D]/30',
    border: 'border-[#FFD93D]'
  },
  equipment: {
    label: 'Equipment & Clean-up',
    icon: 'Package',
    color: 'text-[#2D3436]',
    bg: 'bg-[#E6E6E6]',
    border: 'border-[#2D3436]/40'
  },
  other: {
    label: 'Miscellaneous',
    icon: 'Boxes',
    color: 'text-[#2D3436]',
    bg: 'bg-[#FFE66D]/25',
    border: 'border-[#2D3436]/30'
  }
};

export const generateShareableText = (plan: PartyPlan): string => {
  const itemsByCategory: Record<string, ShoppingItem[]> = {};
  plan.shoppingList.forEach(item => {
    const catLabel = CATEGORY_LABELS[item.category]?.label || 'Other';
    if (!itemsByCategory[catLabel]) {
      itemsByCategory[catLabel] = [];
    }
    itemsByCategory[catLabel].push(item);
  });

  const totalCost = plan.shoppingList.reduce((sum, item) => sum + (item.actualPrice ?? item.estimatedPrice), 0);
  const purchasedCount = plan.shoppingList.filter(i => i.purchased).length;

  let text = `🎉 *PARTY PLAN & SHOPPING LIST: ${plan.title}*\n`;
  text += `👥 ${plan.guestCount} Guests | ⏱️ ${plan.durationHours} Hours | 💰 Budget: ${formatCurrency(plan.budgetLimit)}\n`;
  text += `📍 Venue: ${plan.venue} | Vibe: ${plan.vibe}\n`;
  text += `📊 Progress: ${purchasedCount}/${plan.shoppingList.length} items purchased (${formatCurrency(totalCost)} est. total)\n\n`;

  Object.entries(itemsByCategory).forEach(([category, items]) => {
    text += `━━━ ${category.toUpperCase()} ━━━\n`;
    items.forEach(item => {
      const check = item.purchased ? '✅ [x]' : '⬜ [ ]';
      const price = formatCurrency(item.actualPrice ?? item.estimatedPrice);
      text += `${check} ${item.name} (${item.quantity} ${item.unit}) - ${price} @ ${item.storeRecommended}\n`;
      if (item.notes) {
        text += `   ↳ Note: ${item.notes}\n`;
      }
    });
    text += `\n`;
  });

  if (plan.menu && plan.menu.length > 0) {
    text += `🍽️ *MENU & SIGNATURE DRINKS:*\n`;
    plan.menu.forEach(dish => {
      text += `• ${dish.name} (${dish.type.toUpperCase()}) - ${dish.description}\n`;
    });
    text += `\n`;
  }

  text += `✨ Planned with AI Party Planner & Shopping Agent`;
  return text;
};
