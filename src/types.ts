export type ItemCategory = 
  | 'food_fresh'
  | 'beverages'
  | 'tableware'
  | 'decor'
  | 'entertainment'
  | 'equipment'
  | 'other';

export type PriorityLevel = 'must_have' | 'nice_to_have' | 'backup';

export interface CymbalMartBrandAlternative {
  name: string;
  estimatedPrice: number;
  savings: number;
  isApplied?: boolean;
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: ItemCategory;
  quantity: number;
  unit: string;
  estimatedPrice: number;
  actualPrice?: number;
  storeRecommended: string;
  aisle?: string;
  cymbalMartBrandAlternative?: CymbalMartBrandAlternative;
  notes?: string;
  purchased: boolean;
  isCustom?: boolean;
  priority: PriorityLevel;
}

export interface MenuItem {
  name: string;
  type: 'appetizer' | 'main' | 'side' | 'dessert' | 'cocktail' | 'mocktail' | 'snack';
  servings: number;
  description: string;
  ingredients: string[];
  prepTime: string;
  isSignature?: boolean;
}

export interface TimelineTask {
  timeframe: string;
  tasks: string[];
}

export interface QuantityBreakdown {
  drinkFormula: string;
  foodFormula: string;
  iceFormula: string;
  platesNapkinsFormula: string;
  additionalNotes?: string;
}

export interface PartyPlan {
  id: string;
  title: string;
  theme: string;
  occasion: string;
  guestCount: number;
  durationHours: number;
  budgetLimit: number;
  dietaryPreferences: string[];
  vibe: string;
  venue: string;
  specialRequests?: string;
  storeLocation?: string;
  createdAt: string;
  summary: string;
  keyTips: string[];
  shoppingList: ShoppingItem[];
  menu: MenuItem[];
  timeline: TimelineTask[];
  calculations: QuantityBreakdown;
}

export interface ChatAgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedItems?: Array<{
    name: string;
    category: ItemCategory;
    quantity: number;
    unit: string;
    estimatedPrice: number;
    storeRecommended: string;
    aisle?: string;
  }>;
}

export interface PartyPlannerRequest {
  occasion: string;
  theme: string;
  guestCount: number;
  durationHours: number;
  budgetLimit: number;
  dietaryPreferences: string[];
  vibe: string;
  venue: string;
  specialRequests?: string;
  storeLocation?: string;
  notes?: string;
}

export interface PresetPartyTemplate {
  id: string;
  title: string;
  occasion: string;
  theme: string;
  guestCount: number;
  durationHours: number;
  budgetLimit: number;
  dietaryPreferences: string[];
  vibe: string;
  venue: string;
  specialRequests?: string;
  badge: string;
  description: string;
  iconName: string;
}

export type CUJTaskStep = 'define' | 'review' | 'refine_checkout';

export interface CheckoutOrder {
  orderId: string;
  fulfillmentType: 'curbside_pickup' | 'express_delivery' | 'instore_scan';
  timeSlot: string;
  addressOrStore: string;
  allowSubstitutions: boolean;
  memberSavings: number;
  subtotal: number;
  tax: number;
  total: number;
  itemCount: number;
  timestamp: string;
  status: 'confirmed' | 'pending';
}

export interface DigitalCoupon {
  id: string;
  title: string;
  code: string;
  discountType: 'fixed' | 'percent';
  discountValue: number;
  category: ItemCategory;
  description: string;
  minimumSpend?: number;
  isClipped: boolean;
  expiresText: string;
  badge: string;
}

export interface StoreAisleData {
  aisleNumber: number;
  name: string;
  category: ItemCategory;
  color: string;
  items: ShoppingItem[];
}
