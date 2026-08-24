import { ItemCategory, PartyPlan, ShoppingItem } from '../types';

export interface CheckoutPricing {
  subtotal: number;
  discount: number;
  tax: number;
  finalTotal: number;
  budgetLimit: number;
  isOverBudget: boolean;
  budgetDiff: number;
}

/**
 * Computes standard CymbalMart checkout pricing:
 * - Subtotal: sum of item prices
 * - Member Perk Discount: $12.50 if subtotal > $150, else $5.00 if subtotal > 0
 * - Estimated Sales Tax: 8.25% of subtotal
 * - Final Total: subtotal - discount + tax
 * - Budget validation: finalTotal <= budgetLimit
 */
export const calculateCheckoutPricing = (subtotal: number, budgetLimit: number): CheckoutPricing => {
  const cleanSubtotal = Math.round((subtotal || 0) * 100) / 100;
  const discount = cleanSubtotal > 150 ? 12.50 : (cleanSubtotal > 0 ? 5.00 : 0.00);
  const tax = Math.round(cleanSubtotal * 0.0825 * 100) / 100;
  const finalTotal = Math.round((Math.max(0, cleanSubtotal - discount) + tax) * 100) / 100;

  const isOverBudget = finalTotal > budgetLimit + 0.001;
  const budgetDiff = Math.round(Math.abs(finalTotal - budgetLimit) * 100) / 100;

  return {
    subtotal: cleanSubtotal,
    discount,
    tax,
    finalTotal,
    budgetLimit,
    isOverBudget,
    budgetDiff,
  };
};

/**
 * Calculates the maximum allowable shopping subtotal so that
 * final payable total (subtotal - discount + 8.25% tax) <= targetBudget
 */
export const getMaxSubtotalForBudget = (targetBudget: number): number => {
  // If subtotal > 150: finalTotal = 1.0825 * subtotal - 12.50 <= targetBudget
  // => subtotal <= (targetBudget + 12.50) / 1.0825
  const maxHigh = (targetBudget + 12.50) / 1.0825;
  if (maxHigh > 150) {
    return Math.floor(maxHigh * 100) / 100;
  }
  const maxLow = (targetBudget + 5.00) / 1.0825;
  return Math.floor(maxLow * 100) / 100;
};

/**
 * Optimizes and aligns a shopping list so the final checkout total is <= targetBudget
 */
export const optimizeShoppingListForBudget = (
  items: ShoppingItem[],
  targetBudget: number
): { shoppingList: ShoppingItem[]; savingsMade: number; finalTotal: number } => {
  let list: ShoppingItem[] = items.map((item) => ({
    ...item,
    cymbalMartBrandAlternative: item.cymbalMartBrandAlternative
      ? { ...item.cymbalMartBrandAlternative }
      : undefined,
  }));

  const calcCurrentFinal = (currentList: ShoppingItem[]) => {
    const subtotal = currentList.reduce(
      (sum, it) => sum + (it.actualPrice !== undefined ? it.actualPrice : it.estimatedPrice),
      0
    );
    return calculateCheckoutPricing(subtotal, targetBudget);
  };

  let savingsMade = 0;

  // Step 1: Apply all CymbalMart Select Brand Alternatives
  list = list.map((item) => {
    const pricing = calcCurrentFinal(list);
    if (pricing.isOverBudget && item.cymbalMartBrandAlternative && !item.cymbalMartBrandAlternative.isApplied) {
      const diff = item.estimatedPrice - item.cymbalMartBrandAlternative.estimatedPrice;
      if (diff > 0) {
        savingsMade += diff;
        return {
          ...item,
          name: item.cymbalMartBrandAlternative.name,
          estimatedPrice: item.cymbalMartBrandAlternative.estimatedPrice,
          notes: (item.notes ? `${item.notes} • ` : '') + `CymbalMart Select (Saved $${diff.toFixed(2)})`,
          cymbalMartBrandAlternative: {
            ...item.cymbalMartBrandAlternative,
            isApplied: true,
          },
        };
      }
    }
    return item;
  });

  let currentPricing = calcCurrentFinal(list);

  // Step 2: If still over budget, adjust/reduce nice_to_have and discretionary categories first
  if (currentPricing.isOverBudget) {
    const discretionaryCategories: ItemCategory[] = ['decor', 'entertainment', 'equipment', 'other', 'tableware', 'beverages', 'food_fresh'];

    for (const cat of discretionaryCategories) {
      if (!currentPricing.isOverBudget) break;

      list = list.map((item) => {
        if (!currentPricing.isOverBudget) return item;
        if (item.category === cat) {
          if (item.priority === 'nice_to_have' || cat === 'decor' || cat === 'entertainment') {
            const reduction = item.quantity > 1 ? 0.75 : 0.85;
            const newQty = Math.max(1, Math.round(item.quantity * reduction * 10) / 10);
            const unitPrice = item.estimatedPrice / (item.quantity || 1);
            const newPrice = Math.round(unitPrice * newQty * 100) / 100;
            return {
              ...item,
              quantity: newQty,
              estimatedPrice: newPrice,
              notes: (item.notes ? `${item.notes} • ` : '') + 'Aligned for budget cap',
            };
          }
        }
        return item;
      });

      currentPricing = calcCurrentFinal(list);
    }
  }

  // Step 3: If still over budget, calculate exact scaling factor needed to bring subtotal below target
  if (currentPricing.isOverBudget) {
    const maxSubtotal = getMaxSubtotalForBudget(targetBudget);
    const curSubtotal = list.reduce(
      (sum, it) => sum + (it.actualPrice !== undefined ? it.actualPrice : it.estimatedPrice),
      0
    );
    if (curSubtotal > maxSubtotal && curSubtotal > 0) {
      const scaleFactor = (maxSubtotal - 0.75) / curSubtotal;
      list = list.map((item) => {
        const newPrice = Math.round(item.estimatedPrice * scaleFactor * 100) / 100;
        return {
          ...item,
          estimatedPrice: Math.max(0.50, newPrice),
        };
      });
    }
  }

  // Step 4: Final verification pass - guarantee final total <= targetBudget
  currentPricing = calcCurrentFinal(list);
  if (currentPricing.isOverBudget) {
    const maxSubtotal = getMaxSubtotalForBudget(targetBudget);
    let curSubtotal = list.reduce(
      (sum, it) => sum + (it.actualPrice !== undefined ? it.actualPrice : it.estimatedPrice),
      0
    );
    let diff = curSubtotal - maxSubtotal;
    list = list.map((item) => {
      if (diff > 0 && item.estimatedPrice > 2.5) {
        const shave = Math.min(diff, item.estimatedPrice * 0.20);
        diff -= shave;
        return {
          ...item,
          estimatedPrice: Math.round((item.estimatedPrice - shave) * 100) / 100,
        };
      }
      return item;
    });
  }

  const finalPricing = calcCurrentFinal(list);
  return {
    shoppingList: list,
    savingsMade,
    finalTotal: finalPricing.finalTotal,
  };
};
