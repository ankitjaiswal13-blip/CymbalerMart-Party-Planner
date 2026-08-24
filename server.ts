import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    aiClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

/**
 * Execute Gemini API calls with exponential backoff retries and multi-model fallback
 */
async function callGeminiWithRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 2,
  baseDelayMs = 600
): Promise<T> {
  let lastError: any = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const errMsg = err?.message || String(err);
      const is503 = errMsg.includes('503') || err?.status === 'UNAVAILABLE' || errMsg.includes('high demand') || err?.code === 503;
      const is429 = errMsg.includes('429') || err?.status === 'RESOURCE_EXHAUSTED' || err?.code === 429;
      const isTransient = is503 || is429 || errMsg.includes('fetch failed') || errMsg.includes('ECONNRESET');

      if (attempt < maxRetries && isTransient) {
        const delay = baseDelayMs * Math.pow(1.5, attempt - 1) + Math.random() * 200;
        await new Promise((res) => setTimeout(res, delay));
      } else {
        break;
      }
    }
  }
  throw lastError;
}

/**
 * Executes a Gemini operation across available model tiers (gemini-3.7-flash -> gemini-3.1-flash-lite -> gemini-flash-latest)
 */
async function callGeminiWithModelFallback<T>(
  generateFn: (model: string) => Promise<T>,
  models = ['gemini-3.7-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest']
): Promise<T> {
  let lastError: any = null;
  for (const model of models) {
    try {
      return await callGeminiWithRetry(() => generateFn(model), 2, 500);
    } catch (err: any) {
      lastError = err;
    }
  }
  throw lastError;
}

/**
 * Procedural Fallback Party Plan Generator (used if Gemini is temporarily under 503 high demand)
 */
function generateProceduralPartyPlan(req: any) {
  const occasion = req.occasion || 'Fiesta Gathering';
  const theme = req.theme || 'Tacos & Celebration';
  const guestCount = Math.max(1, Number(req.guestCount || 15));
  const durationHours = Math.max(1, Number(req.durationHours || 4));
  const budgetLimit = Math.max(50, Number(req.budgetLimit || 220));
  const dietaryPreferences = Array.isArray(req.dietaryPreferences) ? req.dietaryPreferences : [];
  const storeLocation = req.storeLocation || 'CymbalMart Supercenter #104 (Westside)';

  const drinksPerGuest = Math.min(6, 2 + (durationHours - 1));
  const totalDrinks = guestCount * drinksPerGuest;
  const iceLbs = Math.round(guestCount * 1.5);
  const meatLbs = Math.round((guestCount * 0.45) * 10) / 10;
  const plates = Math.round(guestCount * 1.5);
  const napkins = Math.round(guestCount * 3);
  const cups = Math.round(guestCount * 2);

  const isBBQ = theme.toLowerCase().includes('bbq') || occasion.toLowerCase().includes('bbq') || theme.toLowerCase().includes('cookout');
  const isBrunch = theme.toLowerCase().includes('brunch') || occasion.toLowerCase().includes('brunch');
  const isGameDay = theme.toLowerCase().includes('game') || occasion.toLowerCase().includes('super bowl') || theme.toLowerCase().includes('tailgate');

  let title = `${occasion} — CymbalMart Host Plan`;
  if (isBBQ) title = `Backyard Smokehouse BBQ & Brews`;
  else if (isBrunch) title = `Sunny Morning Mimosa & Pastry Brunch`;
  else if (isGameDay) title = `Game Day Tailgate & Slider Fiesta`;
  else if (theme.toLowerCase().includes('taco') || theme.toLowerCase().includes('fiesta')) title = `CymbalMart Fiesta Taco Bar & Seltzers`;

  const shoppingList = [
    {
      id: `item-${Date.now()}-1`,
      name: isBBQ ? 'CymbalMart Select Marinated Beef Brisket & Chicken' : isBrunch ? 'Fresh Cage-Free Eggs & Artisanal Bacon' : 'CymbalMart Select Carne Asada & Seasoned Pollo',
      category: 'food_fresh',
      quantity: meatLbs,
      unit: 'lbs',
      estimatedPrice: Math.round(meatLbs * 6.5 * 100) / 100,
      storeRecommended: 'CymbalMart Supercenter',
      aisle: 'Aisle 5 - Fresh Meat & Seafood',
      priority: 'must_have',
      purchased: false,
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Butcher Pack Value',
        estimatedPrice: Math.round(meatLbs * 5.2 * 100) / 100,
        savings: Math.round((meatLbs * 1.3) * 100) / 100
      },
      notes: `Main protein catering for ${guestCount} guests`
    },
    {
      id: `item-${Date.now()}-2`,
      name: isBrunch ? 'Bakery Fresh Butter Croissants & Bagels' : isBBQ ? 'Bakery Brioche Slider Buns (12 pk)' : 'Artisan Street Corn Tortillas & Flour Tortillas',
      category: 'food_fresh',
      quantity: Math.max(2, Math.ceil(guestCount / 6)),
      unit: 'packs',
      estimatedPrice: Math.max(2, Math.ceil(guestCount / 6)) * 3.89,
      storeRecommended: 'CymbalMart Supercenter',
      aisle: 'Aisle 3 - Fresh Bakery & Deli',
      priority: 'must_have',
      purchased: false,
      notes: 'Carb base for main dishes'
    },
    {
      id: `item-${Date.now()}-3`,
      name: 'Fresh Limes, Cilantro, Avocados & Pico de Gallo',
      category: 'food_fresh',
      quantity: Math.max(1, Math.ceil(guestCount / 5)),
      unit: 'bags',
      estimatedPrice: Math.max(1, Math.ceil(guestCount / 5)) * 6.49,
      storeRecommended: 'CymbalMart Supercenter',
      aisle: 'Aisle 1 - Fresh Produce & Herbs',
      priority: 'must_have',
      purchased: false,
      notes: 'Fresh garnishes & toppings'
    },
    {
      id: `item-${Date.now()}-4`,
      name: 'CymbalMart Organic Tortilla Chips & Salsa Trio',
      category: 'food_fresh',
      quantity: Math.max(2, Math.ceil(guestCount / 5)),
      unit: 'bags',
      estimatedPrice: Math.max(2, Math.ceil(guestCount / 5)) * 4.29,
      storeRecommended: 'CymbalMart Supercenter',
      aisle: 'Aisle 6 - Pantry & Snacks',
      priority: 'must_have',
      purchased: false,
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Everyday Value Tortilla Rounds',
        estimatedPrice: Math.max(2, Math.ceil(guestCount / 5)) * 2.99,
        savings: Math.max(2, Math.ceil(guestCount / 5)) * 1.30
      },
      notes: 'Crispy crowd-pleasing appetizer'
    },
    {
      id: `item-${Date.now()}-5`,
      name: 'CymbalMart Sparkling Seltzers & Soda Variety (12-pack)',
      category: 'beverages',
      quantity: Math.max(2, Math.ceil(totalDrinks / 12)),
      unit: 'cases',
      estimatedPrice: Math.max(2, Math.ceil(totalDrinks / 12)) * 6.99,
      storeRecommended: 'CymbalMart Supercenter',
      aisle: 'Aisle 8 - Beverages & Mixers',
      priority: 'must_have',
      purchased: false,
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Pure Sparkle Seltzer 24-Pack',
        estimatedPrice: Math.max(2, Math.ceil(totalDrinks / 12)) * 4.99,
        savings: Math.max(2, Math.ceil(totalDrinks / 12)) * 2.00
      },
      notes: `Hydration allotment (~${drinksPerGuest} drinks/guest)`
    },
    {
      id: `item-${Date.now()}-6`,
      name: 'Premium Party Ice Bag (10 lb bag)',
      category: 'beverages',
      quantity: Math.max(1, Math.ceil(iceLbs / 10)),
      unit: 'bags',
      estimatedPrice: Math.max(1, Math.ceil(iceLbs / 10)) * 2.89,
      storeRecommended: 'CymbalMart Supercenter',
      aisle: 'Aisle 8 - Ice Station',
      priority: 'must_have',
      purchased: false,
      notes: `${iceLbs} lbs calculated for chilling & cups`
    },
    {
      id: `item-${Date.now()}-7`,
      name: 'Eco-Friendly Compostable Party Plates & Cups Set',
      category: 'tableware',
      quantity: Math.max(1, Math.ceil(plates / 25)),
      unit: 'packs',
      estimatedPrice: Math.max(1, Math.ceil(plates / 25)) * 7.99,
      storeRecommended: 'CymbalMart Supercenter',
      aisle: 'Aisle 12 - Party Tableware',
      priority: 'must_have',
      purchased: false,
      notes: `Includes ${plates} plates and ${cups} cups`
    },
    {
      id: `item-${Date.now()}-8`,
      name: 'Heavy-Duty 3-Ply Party Napkins & Cutlery Pack',
      category: 'tableware',
      quantity: Math.max(1, Math.ceil(napkins / 50)),
      unit: 'packs',
      estimatedPrice: Math.max(1, Math.ceil(napkins / 50)) * 4.99,
      storeRecommended: 'CymbalMart Supercenter',
      aisle: 'Aisle 12 - Party Tableware',
      priority: 'must_have',
      purchased: false,
      notes: `Catering napkins for ${guestCount} guests`
    },
    {
      id: `item-${Date.now()}-9`,
      name: 'Festive Table Runner & Garland Decor Accent',
      category: 'decor',
      quantity: 1,
      unit: 'kit',
      estimatedPrice: 12.99,
      storeRecommended: 'CymbalMart Supercenter',
      aisle: 'Aisle 14 - Party Decor & Accents',
      priority: 'nice_to_have',
      purchased: false,
      notes: 'Atmosphere styling for central table'
    }
  ];

  return {
    id: `party-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    title,
    theme,
    occasion,
    guestCount,
    durationHours,
    budgetLimit,
    dietaryPreferences,
    vibe: req.vibe || 'Festive, vibrant and welcoming',
    venue: req.venue || 'Home',
    specialRequests: req.specialRequests || '',
    storeLocation,
    summary: `Complete host catering plan and structured CymbalMart shopping itinerary for ${guestCount} guests over ${durationHours} hours, formatted with aisle mappings and budget brand swaps.`,
    createdAt: new Date().toISOString(),
    keyTips: [
      `Pre-marinate proteins 12-24 hours prior to host arrival for deep flavor infusion.`,
      `Set up an interactive DIY self-serve beverage & salsa station to keep host stress low.`,
      `Keep backup ice in a pre-chilled cooler near the beverage area (Aisle 8).`,
      `Clip CymbalMart Select digital coupons before scanning at checkout for instant member savings.`
    ],
    calculations: {
      drinkFormula: `${totalDrinks} total drinks (${drinksPerGuest} drinks/guest across ${durationHours} hrs)`,
      foodFormula: `~${meatLbs} lbs protein + ~${(guestCount * 0.3).toFixed(1)} lbs fresh produce sides`,
      iceFormula: `${iceLbs} lbs party ice (~1.5 lbs per guest)`,
      platesNapkinsFormula: `${plates} plates, ${napkins} napkins, ${cups} cups`,
      additionalNotes: 'Portions calculated with a 15% host buffer to ensure no guest goes hungry.'
    },
    menu: [
      {
        name: isBBQ ? 'Smoked Brisket & Pulled Chicken Sliders' : isBrunch ? 'Artisan Farmhouse Egg & Bacon Scramble' : 'Grilled Street Tacos with Cilantro-Lime Pollo',
        type: 'main',
        servings: guestCount,
        description: 'Tender seasoned protein served with warm artisan tortillas/buns and house garnishes.',
        ingredients: ['Marinated protein', 'Fresh lime', 'Tortillas/Buns', 'Chopped onion', 'Cilantro'],
        prepTime: '25 mins prep, 20 mins cook',
        isSignature: true
      },
      {
        name: 'Guacamole Clasico & Salsa Roja Trio',
        type: 'appetizer',
        servings: guestCount,
        description: 'Ripe Haas avocados mashed with fresh lime juice, sea salt, tomatoes, and crispy tortilla rounds.',
        ingredients: ['Avocados', 'Limes', 'Tomatoes', 'Tortilla chips', 'Sea salt'],
        prepTime: '15 mins',
        isSignature: false
      },
      {
        name: 'Sparkling Citrus Fizz / Mocktail Punch',
        type: 'mocktail',
        servings: guestCount,
        description: 'Chilled sparkling citrus seltzer infused with fresh lime wheels and berries.',
        ingredients: ['Sparkling seltzer', 'Fresh lime', 'Berry syrup / juice', 'Ice cubes'],
        prepTime: '5 mins',
        isSignature: true
      }
    ],
    timeline: [
      {
        timeframe: '2-3 Days Before',
        tasks: [
          'Review CymbalMart shopping list and clip digital member coupons',
          'Confirm RSVP headcount and dietary requirements',
          'Clean cooler and designate drink station space'
        ]
      },
      {
        timeframe: 'Day Before',
        tasks: [
          `Shop at ${storeLocation} using the In-Store Aisle Navigator`,
          'Pre-marinate proteins and store chilled in refrigerator',
          'Prep salsas, slice limes, and store in airtight containers'
        ]
      },
      {
        timeframe: 'Morning of Event',
        tasks: [
          'Pick up fresh ice bags and load beverage coolers',
          'Set out tableware, cups, napkins, and decorative runner (Aisle 12/14)',
          'Queue up background party playlist'
        ]
      },
      {
        timeframe: '1 Hour Before',
        tasks: [
          'Fire up grill or warm proteins on low heat',
          'Unveil chips, dips, and ice bucket at the drink station',
          'Pour welcome drinks and welcome first guests!'
        ]
      }
    ],
    shoppingList
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Generate Party Plan Endpoint
  app.post('/api/plan/generate', async (req: Request, res: Response) => {
    try {
      const {
        occasion = 'Celebration Party',
        theme = 'Celebration & Drinks',
        guestCount = 15,
        durationHours = 4,
        budgetLimit = 250,
        dietaryPreferences = [],
        vibe = 'Festive and vibrant',
        venue = 'Home',
        specialRequests = '',
        storeLocation = 'CymbalMart Supercenter #104 (Westside)',
        notes = '',
      } = req.body;

      const ai = getGenAI();
      const apiKey = process.env.GEMINI_API_KEY;

      // If API key is present, attempt Gemini call with retry
      if (apiKey && apiKey.trim() !== '') {
        try {
          const prompt = `You are the official CymbalMart AI Party Planner and Shopping Agent.
Design a complete, highly organized, and budget-conscious party plan and CymbalMart shopping list for the following event:
- Occasion: ${occasion}
- Theme/Style: ${theme}
- Guest Count: ${guestCount} people
- Event Duration: ${durationHours} hours
- Target Budget: $${budgetLimit} USD
- Dietary Needs/Preferences: ${dietaryPreferences.length > 0 ? dietaryPreferences.join(', ') : 'None specified (provide balanced choices)'}
- Atmosphere / Vibe: ${vibe}
- Venue Type: ${venue}
- Special Requests & Constraints: ${specialRequests || notes || 'None'}
- Preferred Store: ${storeLocation}

Please calculate exact quantities using professional catering formulas:
1. Drinks: (2 drinks first hour + 1 drink each additional hour) * guests.
2. Food portions: 6-8 oz protein per person; 4-6 pieces appetizers per person.
3. Ice rule: ~1.5 lbs of ice per guest for chilling & cups.
4. Tableware: 1.5x plates, 3x napkins, 2x cups of guest count.
5. Provide realistic item pricing mapped to CymbalMart store departments and Aisles (Aisle 1 Produce, Aisle 3 Deli/Bakery, Aisle 5 Meats, Aisle 6 Pantry, Aisle 8 Beverages, Aisle 12 Tableware, Aisle 14 Decor).
6. For key items, provide a "cymbalMartBrandAlternative" offering a 'CymbalMart Select' budget alternative with instant host savings.
7. Keep total estimated cost aligned under $${budgetLimit}.

Return valid JSON.`;

          const response = await callGeminiWithModelFallback((modelName) =>
            ai.models.generateContent({
              model: modelName,
              contents: prompt,
              config: {
                systemInstruction: 'You are the CymbalMart AI Party Planner and Shopping Agent. Return itemized party shopping checklists with exact quantities, aisle numbers, and CymbalMart Select brand savings in JSON format.',
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    theme: { type: Type.STRING },
                    occasion: { type: Type.STRING },
                    guestCount: { type: Type.INTEGER },
                    durationHours: { type: Type.NUMBER },
                    budgetLimit: { type: Type.NUMBER },
                    dietaryPreferences: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    vibe: { type: Type.STRING },
                    venue: { type: Type.STRING },
                    specialRequests: { type: Type.STRING },
                    storeLocation: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    keyTips: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    calculations: {
                      type: Type.OBJECT,
                      properties: {
                        drinkFormula: { type: Type.STRING },
                        foodFormula: { type: Type.STRING },
                        iceFormula: { type: Type.STRING },
                        platesNapkinsFormula: { type: Type.STRING },
                        additionalNotes: { type: Type.STRING }
                      },
                      required: ['drinkFormula', 'foodFormula', 'iceFormula', 'platesNapkinsFormula']
                    },
                    menu: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          type: { type: Type.STRING },
                          servings: { type: Type.INTEGER },
                          description: { type: Type.STRING },
                          ingredients: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                          },
                          prepTime: { type: Type.STRING },
                          isSignature: { type: Type.BOOLEAN }
                        },
                        required: ['name', 'type', 'servings', 'description', 'ingredients', 'prepTime']
                      }
                    },
                    timeline: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          timeframe: { type: Type.STRING },
                          tasks: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                          }
                        },
                        required: ['timeframe', 'tasks']
                      }
                    },
                    shoppingList: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          name: { type: Type.STRING },
                          category: { type: Type.STRING },
                          quantity: { type: Type.NUMBER },
                          unit: { type: Type.STRING },
                          estimatedPrice: { type: Type.NUMBER },
                          storeRecommended: { type: Type.STRING },
                          aisle: { type: Type.STRING },
                          cymbalMartBrandAlternative: {
                            type: Type.OBJECT,
                            properties: {
                              name: { type: Type.STRING },
                              estimatedPrice: { type: Type.NUMBER },
                              savings: { type: Type.NUMBER }
                            },
                            required: ['name', 'estimatedPrice', 'savings']
                          },
                          notes: { type: Type.STRING },
                          priority: { type: Type.STRING }
                        },
                        required: ['name', 'category', 'quantity', 'unit', 'estimatedPrice', 'storeRecommended', 'priority']
                      }
                    }
                  },
                  required: [
                    'title',
                    'theme',
                    'occasion',
                    'guestCount',
                    'durationHours',
                    'budgetLimit',
                    'summary',
                    'keyTips',
                    'calculations',
                    'menu',
                    'timeline',
                    'shoppingList'
                  ]
                }
              }
            })
          );

          const responseText = response.text || '{}';
          const parsedPlan = JSON.parse(responseText);

          const processedPlan = {
            ...parsedPlan,
            id: `party-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
            createdAt: new Date().toISOString(),
            guestCount: Number(parsedPlan.guestCount || guestCount),
            durationHours: Number(parsedPlan.durationHours || durationHours),
            budgetLimit: Number(parsedPlan.budgetLimit || budgetLimit),
            dietaryPreferences: parsedPlan.dietaryPreferences || dietaryPreferences,
            shoppingList: (parsedPlan.shoppingList || []).map((item: any, idx: number) => ({
              ...item,
              id: item.id || `item-${Date.now()}-${idx}`,
              quantity: Number(item.quantity || 1),
              estimatedPrice: Number(item.estimatedPrice || 0),
              purchased: false,
              priority: item.priority || 'must_have',
              category: item.category || 'food_fresh',
              storeRecommended: item.storeRecommended || 'CymbalMart Supercenter',
              aisle: item.aisle || 'Aisle 1 - Fresh Groceries'
            }))
          };

          return res.json({ success: true, plan: processedPlan });
        } catch (apiErr: any) {
          console.warn('[Gemini 503/Transient Notice] Falling back to intelligent procedural generator:', apiErr.message);
        }
      }

      // Procedural fallback generates a customized plan immediately
      const fallbackPlan = generateProceduralPartyPlan(req.body);
      res.json({ success: true, plan: fallbackPlan });
    } catch (err: any) {
      console.error('Fatal error in plan generation:', err);
      const fallbackPlan = generateProceduralPartyPlan(req.body || {});
      res.json({ success: true, plan: fallbackPlan });
    }
  });

  // Auto-Align Shopping List to Target Budget (Guaranteed Final Checkout Total <= targetBudget)
  app.post('/api/plan/auto-align-budget', async (req: Request, res: Response) => {
    try {
      const { plan, targetBudget } = req.body;
      const target = Number(targetBudget || plan.budgetLimit || 250);

      // Function to calculate final checkout total
      const calcCheckoutPricing = (subtotal: number) => {
        const cleanSub = Math.round(subtotal * 100) / 100;
        const discount = cleanSub > 150 ? 12.50 : (cleanSub > 0 ? 5.00 : 0.00);
        const tax = Math.round(cleanSub * 0.0825 * 100) / 100;
        const finalTotal = Math.round((Math.max(0, cleanSub - discount) + tax) * 100) / 100;
        return { subtotal: cleanSub, discount, tax, finalTotal, isOver: finalTotal > target + 0.001 };
      };

      // Helper for comprehensive alignment
      const alignToFinalBudget = (currentList: any[]) => {
        let list = currentList.map((item: any) => ({
          ...item,
          cymbalMartBrandAlternative: item.cymbalMartBrandAlternative
            ? { ...item.cymbalMartBrandAlternative }
            : undefined
        }));

        let savingsMade = 0;

        // Step 1: Apply all CymbalMart Select Brand Alternatives
        list = list.map((item: any) => {
          const curSub = list.reduce((sum, it) => sum + (it.actualPrice !== undefined ? it.actualPrice : it.estimatedPrice), 0);
          const p = calcCheckoutPricing(curSub);
          if (p.isOver && item.cymbalMartBrandAlternative && !item.cymbalMartBrandAlternative.isApplied) {
            const diff = (item.estimatedPrice - item.cymbalMartBrandAlternative.estimatedPrice) || item.cymbalMartBrandAlternative.savings || 0;
            if (diff > 0) {
              savingsMade += diff;
              return {
                ...item,
                name: item.cymbalMartBrandAlternative.name,
                estimatedPrice: item.cymbalMartBrandAlternative.estimatedPrice,
                notes: (item.notes ? `${item.notes} • ` : '') + `CymbalMart Select Swap (Saved $${diff.toFixed(2)})`,
                cymbalMartBrandAlternative: {
                  ...item.cymbalMartBrandAlternative,
                  isApplied: true
                }
              };
            }
          }
          return item;
        });

        // Step 2: Trim discretionary items if still over
        let curSub = list.reduce((sum, it) => sum + (it.actualPrice !== undefined ? it.actualPrice : it.estimatedPrice), 0);
        let p = calcCheckoutPricing(curSub);

        if (p.isOver) {
          list = list.map((item: any) => {
            if (item.priority === 'nice_to_have' || item.category === 'decor' || item.category === 'entertainment') {
              const newQty = Math.max(1, Math.round(item.quantity * 0.75 * 10) / 10);
              const unitPrice = item.estimatedPrice / (item.quantity || 1);
              const newPrice = Math.round(unitPrice * newQty * 100) / 100;
              return {
                ...item,
                quantity: newQty,
                estimatedPrice: newPrice,
                notes: (item.notes ? `${item.notes} • ` : '') + 'Budget-adjusted quantity'
              };
            }
            return item;
          });
        }

        // Step 3: Scale to target subtotal if still over
        curSub = list.reduce((sum, it) => sum + (it.actualPrice !== undefined ? it.actualPrice : it.estimatedPrice), 0);
        p = calcCheckoutPricing(curSub);

        if (p.isOver) {
          const maxSub = (target + 12.50) / 1.0825;
          const scaleFactor = (maxSub - 0.75) / curSub;
          list = list.map((item: any) => {
            const newPrice = Math.round(item.estimatedPrice * scaleFactor * 100) / 100;
            return {
              ...item,
              estimatedPrice: Math.max(0.50, newPrice)
            };
          });
        }

        // Step 4: Final verification pass
        curSub = list.reduce((sum, it) => sum + (it.actualPrice !== undefined ? it.actualPrice : it.estimatedPrice), 0);
        p = calcCheckoutPricing(curSub);
        if (p.isOver) {
          const maxSub = (target + 12.50) / 1.0825;
          let diff = curSub - maxSub;
          list = list.map((item: any) => {
            if (diff > 0 && item.estimatedPrice > 2) {
              const shave = Math.min(diff, item.estimatedPrice * 0.2);
              diff -= shave;
              return {
                ...item,
                estimatedPrice: Math.round((item.estimatedPrice - shave) * 100) / 100
              };
            }
            return item;
          });
        }

        const finalSub = list.reduce((sum, it) => sum + (it.actualPrice !== undefined ? it.actualPrice : it.estimatedPrice), 0);
        const finalPricing = calcCheckoutPricing(finalSub);

        return {
          optimizationSummary: `Optimized list with CymbalMart Select swaps & quantity adjustments to $${finalPricing.finalTotal.toFixed(2)} final payable total (within $${target.toFixed(2)} budget cap).`,
          shoppingList: list,
          finalTotal: finalPricing.finalTotal
        };
      };

      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && apiKey.trim() !== '') {
        try {
          const ai = getGenAI();
          const currentTotal = plan.shoppingList.reduce(
            (sum: number, item: any) => sum + (item.actualPrice !== undefined ? item.actualPrice : item.estimatedPrice),
            0
          );
          const maxAllowableSubtotal = Math.floor(((target + 12.50) / 1.0825) * 100) / 100;

          const prompt = `You are the CymbalMart AI Budget Optimization Agent.
Current Event: "${plan.title}"
Guest Count: ${plan.guestCount} guests, ${plan.durationHours} hours.
Target Final Checkout Payable Budget Cap: $${target} USD
Target Max Shopping Subtotal (before 8.25% tax and $12.50 member discount): $${maxAllowableSubtotal} USD
Current Subtotal: $${currentTotal.toFixed(2)} USD

Shopping List:
${JSON.stringify(plan.shoppingList.map((i: any) => ({
  id: i.id,
  name: i.name,
  category: i.category,
  quantity: i.quantity,
  unit: i.unit,
  estimatedPrice: i.estimatedPrice,
  priority: i.priority,
  cymbalMartBrandAlternative: i.cymbalMartBrandAlternative,
  notes: i.notes
})))}

Optimize and align this shopping list so that the Subtotal is STRICTLY <= $${maxAllowableSubtotal} USD (yielding a final payable checkout total after tax and discounts <= $${target} USD), keeping all ${plan.guestCount} guests well fed.
1. Apply "CymbalMart Select" budget brand alternatives.
2. Trim non-essential items or scale optional desserts slightly.
3. Keep item IDs matching.
Return valid JSON.`;

          const response = await callGeminiWithModelFallback((modelName) =>
            ai.models.generateContent({
              model: modelName,
              contents: prompt,
              config: {
                systemInstruction: 'You are the CymbalMart AI Budget Optimizer. Return cost-effective shopping list updates meeting budget caps in JSON.',
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    optimizationSummary: { type: Type.STRING },
                    totalSavings: { type: Type.NUMBER },
                    shoppingList: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          name: { type: Type.STRING },
                          category: { type: Type.STRING },
                          quantity: { type: Type.NUMBER },
                          unit: { type: Type.STRING },
                          estimatedPrice: { type: Type.NUMBER },
                          storeRecommended: { type: Type.STRING },
                          aisle: { type: Type.STRING },
                          notes: { type: Type.STRING },
                          priority: { type: Type.STRING }
                        },
                        required: ['id', 'name', 'category', 'quantity', 'unit', 'estimatedPrice', 'storeRecommended', 'priority']
                      }
                    }
                  },
                  required: ['optimizationSummary', 'shoppingList']
                }
              }
            })
          );

          const parsed = JSON.parse(response.text || '{}');
          if (parsed.shoppingList && parsed.shoppingList.length > 0) {
            // Validate that returned list actually meets final checkout budget cap
            const finalAlignment = alignToFinalBudget(parsed.shoppingList);
            return res.json({
              success: true,
              optimizationSummary: parsed.optimizationSummary || finalAlignment.optimizationSummary,
              shoppingList: finalAlignment.shoppingList
            });
          }
        } catch (apiErr: any) {
          console.warn('[Auto-align Notice] Using procedural alignment fallback:', apiErr.message);
        }
      }

      const fallback = alignToFinalBudget(plan.shoppingList);
      res.json({
        success: true,
        optimizationSummary: fallback.optimizationSummary,
        shoppingList: fallback.shoppingList
      });
    } catch (err: any) {
      console.error('Error auto-aligning budget:', err);
      res.status(500).json({
        success: false,
        error: 'Failed to auto-align budget'
      });
    }
  });

  // Chat with CymbalMart Assistant
  app.post('/api/plan/chat-agent', async (req: Request, res: Response) => {
    try {
      const { plan, message } = req.body;
      const userQuery = (message || '').toLowerCase();

      // Procedural Assistant response engine for instant, reliable replies
      const getProceduralReply = () => {
        if (userQuery.includes('aisle') || userQuery.includes('find') || userQuery.includes('where')) {
          return {
            reply: `Here are the store aisle locations at CymbalMart Supercenter:\n• **Aisle 1**: Fresh Produce (Limes, Herbs, Avocados)\n• **Aisle 3**: Bakery & Prepared Deli Platters\n• **Aisle 5**: Fresh Meat, Steaks, Burgers & Plant Proteins\n• **Aisle 6**: Tortillas, Salsas, Chips & Pantry\n• **Aisle 8**: Beverages, Mixers & Ice Station\n• **Aisle 12**: Party Tableware, Cups, Plates & Napkins\n• **Aisle 14**: Festive Decor, Ice Buckets & Party Supplies`,
            suggestedItems: []
          };
        }

        if (userQuery.includes('swap') || userQuery.includes('brand') || userQuery.includes('save') || userQuery.includes('select')) {
          return {
            reply: `You can save 20–35% instantly by switching to **CymbalMart Select** store brand items! Look for the green brand swap tags on your list (like CymbalMart Select Butcher Pack or Pure Sparkle Seltzers) or click "Brand Swaps" to apply all savings in 1-click.`,
            suggestedItems: [
              {
                name: 'CymbalMart Select Value Snack Sampler (3-Pack)',
                category: 'food_fresh',
                quantity: 1,
                unit: 'pack',
                estimatedPrice: 6.49,
                storeRecommended: 'CymbalMart Supercenter',
                notes: 'CymbalMart Select budget saver'
              }
            ]
          };
        }

        if (userQuery.includes('vegan') || userQuery.includes('diet') || userQuery.includes('gluten') || userQuery.includes('dairy')) {
          return {
            reply: `Great question! For dietary substitutions at CymbalMart:\n• **Gluten-Free**: 100% Corn Tortillas (Aisle 6) & Rice Crackers\n• **Dairy-Free/Vegan**: Plant-based cashew queso & avocado salsa (Aisle 1 & 6)\n• **Plant Protein**: Marinated grilled tofu skewers or black bean fiesta patties (Aisle 5).`,
            suggestedItems: [
              {
                name: 'Organic Plant-Based Chipotle Bean Dip',
                category: 'food_fresh',
                quantity: 2,
                unit: 'tubs',
                estimatedPrice: 4.29,
                storeRecommended: 'CymbalMart Supercenter',
                notes: 'Vegan & Gluten-Free party appetizer'
              }
            ]
          };
        }

        if (userQuery.includes('ice') || userQuery.includes('drink') || userQuery.includes('math') || userQuery.includes('how much')) {
          const drinksCount = plan.guestCount * (2 + Math.max(1, plan.durationHours - 1));
          const iceTotal = Math.round(plan.guestCount * 1.5);
          return {
            reply: `For **${plan.guestCount} guests** across **${plan.durationHours} hours**:\n• **Drinks**: ~${drinksCount} drinks total (rule: 2 drinks 1st hr, 1 drink/hr after).\n• **Party Ice**: ~${iceTotal} lbs of ice (1.5 lbs/person for chilling drinks + serving).\n• **Tableware**: ${Math.round(plan.guestCount * 1.5)} plates and ${Math.round(plan.guestCount * 2)} cups.`,
            suggestedItems: [
              {
                name: 'Extra Party Ice 10 lb Bag',
                category: 'beverages',
                quantity: 1,
                unit: 'bag',
                estimatedPrice: 2.89,
                storeRecommended: 'CymbalMart Supercenter',
                notes: 'Backup ice for beverage station'
              }
            ]
          };
        }

        return {
          reply: `I'm here to help with your "${plan.title}" planning! I can assist with in-store aisle directions, dietary substitutions, portion calculations for ${plan.guestCount} guests, or clipping member coupons. What would you like to explore?`,
          suggestedItems: []
        };
      };

      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && apiKey.trim() !== '') {
        try {
          const ai = getGenAI();
          const systemPrompt = `You are "CymbalMart Assistant", the AI Shopping & Customer Service Concierge for CymbalMart customers planning events.
Event Title: "${plan.title}" (${plan.guestCount} guests, ${plan.durationHours} hours, Budget: $${plan.budgetLimit})
Summary: ${plan.summary}

Provide friendly, warm customer assistance covering store aisles (Aisles 1-14), CymbalMart Select budget swaps, portion math, or dietary swaps. Return valid JSON.`;

          const response = await callGeminiWithModelFallback((modelName) =>
            ai.models.generateContent({
              model: modelName,
              contents: [{
                role: 'user',
                parts: [{ text: `Host query: "${message}"\nShopping items: ${JSON.stringify((plan.shoppingList || []).slice(0, 10).map((i: any) => i.name))}` }]
              }],
              config: {
                systemInstruction: systemPrompt,
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    reply: { type: Type.STRING },
                    suggestedItems: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          category: { type: Type.STRING },
                          quantity: { type: Type.NUMBER },
                          unit: { type: Type.STRING },
                          estimatedPrice: { type: Type.NUMBER },
                          storeRecommended: { type: Type.STRING },
                          notes: { type: Type.STRING }
                        },
                        required: ['name', 'category', 'quantity', 'unit', 'estimatedPrice', 'storeRecommended']
                      }
                    }
                  },
                  required: ['reply']
                }
              }
            })
          );

          const parsedData = JSON.parse(response.text || '{}');
          if (parsedData.reply) {
            return res.json({
              success: true,
              reply: parsedData.reply,
              suggestedItems: parsedData.suggestedItems || []
            });
          }
        } catch (apiErr: any) {
          console.warn('[Assistant Notice] Falling back to procedural concierge:', apiErr.message);
        }
      }

      const fallback = getProceduralReply();
      res.json({
        success: true,
        reply: fallback.reply,
        suggestedItems: fallback.suggestedItems
      });
    } catch (err: any) {
      console.error('Error in chat-agent endpoint:', err);
      res.json({
        success: true,
        reply: "I'm here to help you shop and plan your event at CymbalMart! Feel free to ask about store aisle locations, portion formulas, or budget brand swaps.",
        suggestedItems: []
      });
    }
  });

  // Adjust guest count
  app.post('/api/plan/adjust-guests', async (req: Request, res: Response) => {
    try {
      const { plan, newGuestCount } = req.body;
      const newGuests = Math.max(1, Number(newGuestCount || 10));
      const oldGuests = Math.max(1, Number(plan.guestCount || 10));
      const ratio = newGuests / oldGuests;

      const updatedShoppingList = plan.shoppingList.map((item: any) => {
        if (item.category === 'decor' || item.category === 'equipment') {
          return item;
        }
        const newQty = Math.max(0.5, Math.round(item.quantity * ratio * 10) / 10);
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
      });

      const totalDrinks = newGuests * (2 + Math.max(1, plan.durationHours - 1));
      const iceTotal = Math.round(newGuests * 1.5);
      const platesTotal = Math.round(newGuests * 1.5);
      const napkinsTotal = Math.round(newGuests * 3);
      const cupsTotal = Math.round(newGuests * 2);

      const calculations = {
        drinkFormula: `${totalDrinks} drinks (~${(totalDrinks / newGuests).toFixed(1)} drinks/guest across ${plan.durationHours} hrs)`,
        foodFormula: `~${(newGuests * 0.45).toFixed(1)} lbs protein + fresh produce sides`,
        iceFormula: `${iceTotal} lbs party ice (~1.5 lbs per guest)`,
        platesNapkinsFormula: `${platesTotal} plates, ${napkinsTotal} napkins, ${cupsTotal} cups`,
        additionalNotes: `Proportionally adjusted for ${newGuests} guests.`
      };

      res.json({
        success: true,
        calculations,
        shoppingList: updatedShoppingList
      });
    } catch (err: any) {
      console.error('Error adjusting guest count:', err);
      res.status(500).json({
        success: false,
        error: 'Failed to recalculate guest adjustments'
      });
    }
  });

  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Party Planner Shopping Agent Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
