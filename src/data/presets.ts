import { PartyPlan, PresetPartyTemplate } from '../types';

export const PRESET_TEMPLATES: PresetPartyTemplate[] = [
  {
    id: 'taco-fiesta',
    title: 'Fiesta Taco Bar & Margarita Lounge',
    occasion: 'Weekend Gathering / Mixer',
    theme: 'Vibrant Mexican Street Food & Margaritas',
    guestCount: 16,
    durationHours: 4,
    budgetLimit: 280,
    dietaryPreferences: ['Vegetarian Options', 'Gluten-Free Tortillas/Crackers'],
    vibe: 'Festive, relaxed, warm, upbeat playlist',
    venue: 'Home & Backyard Patio',
    specialRequests: 'Include fresh guacamole bar and signature batch margarita recipe',
    badge: 'CymbalMart Best Seller',
    description: 'Street-style taco buffet with citrus carnitas, chipotle chicken, salsa trio, and a craft margarita/aguas frescas station.',
    iconName: 'Utensils'
  },
  {
    id: 'cozy-wine-charcuterie',
    title: 'Artisan Wine & Charcuterie Soirée',
    occasion: 'Dinner & Wine Tasting',
    theme: 'Rustic Chic Cheese, Wine & Tapas',
    guestCount: 12,
    durationHours: 3.5,
    budgetLimit: 220,
    dietaryPreferences: ['Nut-Free Safe', 'Vegetarian Options'],
    vibe: 'Intimate, candlelit, jazz vinyl records, sophisticated',
    venue: 'Living Room & Dining Area',
    specialRequests: 'Curate artisan cheeses and organic fig jam with wine pairings',
    badge: 'Host Favorite',
    description: 'Layered graze board with cured meats, gourmet cheeses, fig preserves, toasted crostini, paired reds/whites and mocktail spritzers.',
    iconName: 'Wine'
  },
  {
    id: 'kids-superhero-bash',
    title: 'Super-Hero Kids Birthday Blast',
    occasion: 'Kids / Family Birthday',
    theme: 'Comic Book Action & Hero Academy',
    guestCount: 22,
    durationHours: 3,
    budgetLimit: 320,
    dietaryPreferences: ['Nut-Free Safe', 'Dairy-Free Alternatives'],
    vibe: 'High-energy, colorful, action-packed games, playful',
    venue: 'Backyard or Community Hall',
    specialRequests: 'Include allergy-friendly snacks and heroic juice punch bowls',
    badge: 'Family Friendly',
    description: 'Hero shield pizzas, power punch juice dispensers, superhero photo backdrop, cape favors, obstacle games, and custom cake.',
    iconName: 'Sparkles'
  },
  {
    id: 'backyard-bbq-cookout',
    title: 'Smoky Backyard BBQ & Lawn Games',
    occasion: 'Backyard BBQ & Cookout',
    theme: 'All-American Grill & Chill',
    guestCount: 24,
    durationHours: 5,
    budgetLimit: 380,
    dietaryPreferences: ['Vegetarian Options', 'Dairy-Free Alternatives'],
    vibe: 'Sunny, laidback, cold drinks in coolers, cornhole tournament',
    venue: 'Backyard Lawn & Deck',
    specialRequests: 'Include veggie skewers and craft cider options',
    badge: 'Crowd Pleaser',
    description: 'Smoked pulled pork & burgers, sweet corn, mac & cheese, crisp coleslaw, craft beers, iced lemonade, and s’mores firepit kit.',
    iconName: 'Flame'
  },
  {
    id: 'glam-cocktail-gatsby',
    title: 'Midnight Glam Cocktail & Canapés',
    occasion: 'Craft Cocktail & Tapas Night',
    theme: 'Speakeasy Velvet & Gold',
    guestCount: 18,
    durationHours: 4,
    budgetLimit: 400,
    dietaryPreferences: ['Pescatarian Friendly', 'Gluten-Free Tortillas/Crackers'],
    vibe: 'Upscale, ambient dim lighting, electro-swing, cocktail attire',
    venue: 'Modern Apartment / Lounge',
    specialRequests: 'Require premium cocktail garnishes and passed smoked salmon canapés',
    badge: 'Upscale Select',
    description: 'Craft cocktail bar with smoked Old Fashioneds & French 75s, passed truffle canapés, smoked salmon bites, and metallic gold decor.',
    iconName: 'GlassWater'
  }
];

export const INITIAL_DEFAULT_PLAN: PartyPlan = {
  id: 'taco-fiesta-plan',
  title: 'Fiesta Taco Bar & Margarita Lounge',
  theme: 'Vibrant Mexican Street Taco Station & Agave Bar',
  occasion: 'Friends Gathering / Weekend Party',
  guestCount: 16,
  durationHours: 4,
  budgetLimit: 280,
  dietaryPreferences: ['Vegetarian Options', 'Gluten-Free Tortillas/Crackers'],
  vibe: 'Warm, colorful, festive music, easy self-serve buffet',
  venue: 'Home kitchen & patio',
  specialRequests: 'Include fresh guacamole bar and signature batch margarita recipe with mocktail options',
  storeLocation: 'CymbalMart Supercenter #104 (Westside)',
  createdAt: new Date().toISOString(),
  summary: 'A stress-free self-serve taco bar allowing all 16 guests to build custom tacos, complemented by a batch margarita jug, hibiscus iced tea, fresh guacamole bar, and vibrant festive tabletop decor.',
  keyTips: [
    'Pre-cook meat in a slow cooker on "keep warm" so you can enjoy the party.',
    'Keep cold items (guacamole, sour cream, salsas) nested in bowls over ice trays.',
    'Formula: 3-4 tacos per person = 55-65 total tortillas & 6 lbs total protein.',
    'Beverage calculation: 4 drinks per person over 4 hours = ~64 total drinks (beer, seltzers, batch margaritas, mocktails).'
  ],
  calculations: {
    drinkFormula: '16 guests × (2 drinks first hour + 1 drink/hr × 3 hrs) = 80 total drink servings (~40 alcoholic, ~25 seltzers/sodas, ~15 mocktails).',
    foodFormula: '3.5 tacos/person = 56 tacos total. Protein: 4.5 lbs carnitas pork + 3 lbs seasoned chicken + 2 cans black beans. Tortillas: 60 pack.',
    iceFormula: '1.5 lbs ice per guest = 24 lbs total -> 3 standard 8-lb bags (2 for bar/cooler, 1 for food chilling).',
    platesNapkinsFormula: '16 guests × 2 = 32 sturdy plates, 60 napkins, 40 cocktail cups.'
  },
  menu: [
    {
      name: 'Slow-Cooker Citrus Carnitas',
      type: 'main',
      servings: 16,
      description: 'Tender pork shoulder simmered with orange juice, lime, cumin, and garlic, crisped under the broiler.',
      ingredients: ['Pork shoulder (4.5 lbs)', 'Oranges', 'Limes', 'Garlic', 'Cumin & Oregano'],
      prepTime: '20 min prep (4 hrs slow cook)',
      isSignature: true
    },
    {
      name: 'Smoky Chipotle Grilled Chicken',
      type: 'main',
      servings: 16,
      description: 'Juicy sliced chicken thigh strips marinated in adobo peppers, lime, and cilantro.',
      ingredients: ['Chicken thighs (3 lbs)', 'Chipotle in adobo', 'Cilantro', 'Olive oil'],
      prepTime: '25 min'
    },
    {
      name: 'Tableside Fresh Guacamole & Salsa Trio',
      type: 'appetizer',
      servings: 16,
      description: 'Creamy Hass avocados with pico de gallo, salsa verde, and roasted habanero salsa with warm tortilla chips.',
      ingredients: ['6 large Hass avocados', 'Roma tomatoes', 'Red onion', 'Jalapeños', 'Fresh cilantro', 'Limes'],
      prepTime: '15 min'
    },
    {
      name: 'Signature Grand Agave Batch Margarita',
      type: 'cocktail',
      servings: 24,
      description: 'Fresh-squeezed lime juice, 100% blue agave tequila, triple sec, organic agave nectar, with chili-lime Tajín rim.',
      ingredients: ['Blanco Tequila (750ml)', 'Fresh limes (15)', 'Cointreau/Triple Sec (375ml)', 'Agave nectar', 'Tajín seasoning'],
      prepTime: '10 min pitcher prep',
      isSignature: true
    },
    {
      name: 'Hibiscus Agua de Jamaica (Mocktail)',
      type: 'mocktail',
      servings: 16,
      description: 'Ruby-red tart and sweet hibiscus tea infused with cinnamon and fresh mint sprigs.',
      ingredients: ['Dried hibiscus flowers', 'Cinnamon stick', 'Cane sugar', 'Fresh mint'],
      prepTime: '15 min steep'
    },
    {
      name: 'Cinnamon Sugar Churro Bites',
      type: 'dessert',
      servings: 16,
      description: 'Bite-sized crispy churros served with warm Mexican spiced chocolate dipping sauce.',
      ingredients: ['Churros (frozen/bakery)', 'Dulce de leche or Dark chocolate', 'Cinnamon sugar'],
      prepTime: '10 min bake'
    }
  ],
  timeline: [
    {
      timeframe: '3 Days Before',
      tasks: [
        'Finalize guest headcount & verify dietary restrictions.',
        'Order CymbalMart party tableware, napkins, cups, and fiesta garland.'
      ]
    },
    {
      timeframe: '1 Day Before',
      tasks: [
        'Pick up fresh meats, produce, limes, and dairy at CymbalMart.',
        'Marinate chicken thighs and trim pork shoulder for carnitas.',
        'Mix Agua de Jamaica base and batch margarita citrus mix in sealed carafes.',
        'Chill Mexican lagers and sparkling mineral waters in the fridge.'
      ]
    },
    {
      timeframe: 'Day of Party (Morning)',
      tasks: [
        'Start carnitas in the slow cooker on LOW (set for 6 hours).',
        'Set up taco bar buffet layout: plates, warm tortillas, meats, hot toppings, cold toppings, napkins.',
        'Pick up 3 bags of CymbalMart Party Ice.'
      ]
    },
    {
      timeframe: '1 Hour Before Guests Arrive',
      tasks: [
        'Grill the marinated chicken thighs and slice into warm buffet dish.',
        'Mash fresh avocados for guacamole with lime and salt.',
        'Warm corn and flour street tortillas in foil in a 250°F oven.',
        'Add ice and tequila to the margarita dispenser; start the party playlist!'
      ]
    }
  ],
  shoppingList: [
    // FOOD & FRESH GROCERIES
    {
      id: 'food-1',
      name: 'Bone-in Pork Shoulder Roast (4.5 lbs)',
      category: 'food_fresh',
      quantity: 4.5,
      unit: 'lbs',
      estimatedPrice: 18.50,
      storeRecommended: 'CymbalMart Fresh',
      aisle: 'Aisle 5 - Meat & Poultry',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Pork Shoulder Value Pack',
        estimatedPrice: 14.50,
        savings: 4.00
      },
      notes: 'For slow-cooker citrus carnitas main',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'food-2',
      name: 'Boneless Skinless Chicken Thighs (3 lbs)',
      category: 'food_fresh',
      quantity: 3,
      unit: 'lbs',
      estimatedPrice: 13.50,
      storeRecommended: 'CymbalMart Fresh',
      aisle: 'Aisle 5 - Meat & Poultry',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Fresh Chicken Thighs 3lb Pack',
        estimatedPrice: 10.50,
        savings: 3.00
      },
      notes: 'Chipotle lime marinade',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'food-3',
      name: 'Hass Avocados (6-8 ct bulk bag)',
      category: 'food_fresh',
      quantity: 1,
      unit: 'bag',
      estimatedPrice: 6.99,
      storeRecommended: 'CymbalMart Fresh',
      aisle: 'Aisle 1 - Fresh Produce',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Ripe Hass Avocado Bag',
        estimatedPrice: 5.49,
        savings: 1.50
      },
      notes: 'Check for slight give when pressed for guacamole',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'food-4',
      name: 'Fresh Seedless Limes (15-20 ct bag)',
      category: 'food_fresh',
      quantity: 1,
      unit: 'bag',
      estimatedPrice: 5.49,
      storeRecommended: 'CymbalMart Fresh',
      aisle: 'Aisle 1 - Fresh Produce',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Jumbo Lime Bag',
        estimatedPrice: 3.99,
        savings: 1.50
      },
      notes: 'For guacamole, carnitas, tacos, and margarita garnish',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'food-5',
      name: 'Roma Tomatoes (2 lbs) & Fresh Cilantro Bunches (3)',
      category: 'food_fresh',
      quantity: 1,
      unit: 'bundle',
      estimatedPrice: 4.20,
      storeRecommended: 'CymbalMart Fresh',
      aisle: 'Aisle 1 - Fresh Produce',
      notes: 'For pico de gallo & fresh garnish',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'food-6',
      name: 'Yellow Corn & Flour Street Tortillas (60 ct pack)',
      category: 'food_fresh',
      quantity: 2,
      unit: 'packs',
      estimatedPrice: 7.00,
      storeRecommended: 'CymbalMart Grocery',
      aisle: 'Aisle 6 - Bakery & Tortillas',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Traditional Corn Tortillas 60ct',
        estimatedPrice: 5.20,
        savings: 1.80
      },
      notes: 'Keep warm in foil packets',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'food-7',
      name: 'Cotija & Shredded Oaxaca Cheese (16 oz)',
      category: 'food_fresh',
      quantity: 2,
      unit: 'packs',
      estimatedPrice: 8.50,
      storeRecommended: 'CymbalMart Grocery',
      aisle: 'Aisle 3 - Dairy & Deli',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Mexican Blend Cheese 16oz',
        estimatedPrice: 6.50,
        savings: 2.00
      },
      notes: 'Crumbled Cotija adds authentic flavor',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'food-8',
      name: 'Restaurant Style Sea Salt Tortilla Chips (18 oz)',
      category: 'food_fresh',
      quantity: 3,
      unit: 'large bags',
      estimatedPrice: 10.50,
      storeRecommended: 'CymbalMart Grocery',
      aisle: 'Aisle 6 - Snacks & Chips',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Cantina Tortilla Chips 20oz',
        estimatedPrice: 7.50,
        savings: 3.00
      },
      notes: 'For salsa & guacamole bar',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'food-9',
      name: 'Cinnamon Sugar Churro Bites & Chocolate Dip',
      category: 'food_fresh',
      quantity: 2,
      unit: 'boxes',
      estimatedPrice: 8.99,
      storeRecommended: 'CymbalMart Bakery / Freezer',
      aisle: 'Aisle 10 - Frozen Desserts',
      notes: 'Easy 10-minute warm dessert',
      purchased: false,
      priority: 'nice_to_have'
    },
    // BEVERAGES
    {
      id: 'bev-1',
      name: '100% Blue Agave Blanco Tequila (750ml)',
      category: 'beverages',
      quantity: 1,
      unit: 'bottle',
      estimatedPrice: 26.00,
      storeRecommended: 'CymbalMart Spirits & Bar',
      aisle: 'Aisle 8 - Beverages & Spirits',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select 100% Blue Agave Tequila 750ml',
        estimatedPrice: 19.99,
        savings: 6.01
      },
      notes: 'For signature batch margaritas',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'bev-2',
      name: 'Mexican Style Lager Beer (12-pack bottles/cans)',
      category: 'beverages',
      quantity: 2,
      unit: '12-packs',
      estimatedPrice: 34.00,
      storeRecommended: 'CymbalMart Spirits & Bar',
      aisle: 'Aisle 8 - Beverages & Spirits',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Especial Cerveza 12pk',
        estimatedPrice: 26.00,
        savings: 8.00
      },
      notes: 'Serve on ice with fresh lime wedges',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'bev-3',
      name: 'Sparkling Mineral Water / Lime Seltzers (12-pack)',
      category: 'beverages',
      quantity: 2,
      unit: 'cases',
      estimatedPrice: 18.00,
      storeRecommended: 'CymbalMart Grocery',
      aisle: 'Aisle 8 - Beverages',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Lime Sparkling Water 12pk',
        estimatedPrice: 9.99,
        savings: 8.01
      },
      notes: 'Non-alcoholic refresher & cocktail mixer',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'bev-4',
      name: 'Dried Hibiscus Flowers & Organic Agave Nectar',
      category: 'beverages',
      quantity: 1,
      unit: 'set',
      estimatedPrice: 7.50,
      storeRecommended: 'CymbalMart Grocery',
      aisle: 'Aisle 7 - Specialty Teas & Sweeteners',
      notes: 'For mocktail Agua de Jamaica',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'bev-5',
      name: 'CymbalMart Party Ice Bags (8 lbs each)',
      category: 'beverages',
      quantity: 3,
      unit: 'bags',
      estimatedPrice: 8.50,
      storeRecommended: 'CymbalMart Grocery',
      aisle: 'Front Ice Dispensers',
      notes: 'Calculated 24 lbs for drinks & chilling bowls',
      purchased: false,
      priority: 'must_have'
    },
    // TABLEWARE & DISPOSABLES
    {
      id: 'tab-1',
      name: 'Heavy-Duty Compostable Dinner Plates (40 ct)',
      category: 'tableware',
      quantity: 1,
      unit: 'pack',
      estimatedPrice: 14.99,
      storeRecommended: 'CymbalMart Party Aisles',
      aisle: 'Aisle 12 - Party Supplies',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Sturdy Paper Plates 50ct',
        estimatedPrice: 9.99,
        savings: 5.00
      },
      notes: 'Sturdy for saucy carnitas tacos',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'tab-2',
      name: 'Festive Fiesta Cocktail Napkins & Cutlery (100 ct)',
      category: 'tableware',
      quantity: 1,
      unit: 'pack',
      estimatedPrice: 7.99,
      storeRecommended: 'CymbalMart Party Aisles',
      aisle: 'Aisle 12 - Party Supplies',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select 2-Ply Party Napkins 120ct',
        estimatedPrice: 4.99,
        savings: 3.00
      },
      notes: 'High quantity for finger foods & drinks',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'tab-3',
      name: 'Clear Acrylic Drink Tumblers 12oz (50 ct)',
      category: 'tableware',
      quantity: 1,
      unit: 'pack',
      estimatedPrice: 9.99,
      storeRecommended: 'CymbalMart Party Aisles',
      aisle: 'Aisle 12 - Party Supplies',
      notes: 'For margaritas and mocktails',
      purchased: false,
      priority: 'must_have'
    },
    // DECOR & ATMOSPHERE
    {
      id: 'dec-1',
      name: 'Mexican Papel Picado Banners (2-pack garland)',
      category: 'decor',
      quantity: 1,
      unit: 'pack',
      estimatedPrice: 9.99,
      storeRecommended: 'CymbalMart Party Aisles',
      aisle: 'Aisle 14 - Party Decor',
      notes: 'Hangs over patio or buffet table instantly setting the vibe',
      purchased: false,
      priority: 'nice_to_have'
    },
    {
      id: 'dec-2',
      name: 'Serape Stripe Woven Table Runner',
      category: 'decor',
      quantity: 1,
      unit: 'runner',
      estimatedPrice: 8.50,
      storeRecommended: 'CymbalMart Party Aisles',
      aisle: 'Aisle 14 - Party Decor',
      notes: 'Adds instant color to taco buffet line',
      purchased: false,
      priority: 'nice_to_have'
    },
    // EQUIPMENT & ESSENTIALS
    {
      id: 'eq-1',
      name: 'Heavy Duty Party Trash Bags & Disinfecting Wipes',
      category: 'equipment',
      quantity: 1,
      unit: 'box',
      estimatedPrice: 6.99,
      storeRecommended: 'CymbalMart Cleaning',
      aisle: 'Aisle 15 - Cleaning & Trash',
      cymbalMartBrandAlternative: {
        name: 'CymbalMart Select Flex Tough Trash Bags 20ct',
        estimatedPrice: 4.50,
        savings: 2.49
      },
      notes: 'Clean up station near buffet',
      purchased: false,
      priority: 'must_have'
    },
    {
      id: 'eq-2',
      name: 'Taco Serving Stands / Stainless Dividers (4 pk)',
      category: 'equipment',
      quantity: 1,
      unit: 'pack',
      estimatedPrice: 12.00,
      storeRecommended: 'CymbalMart Housewares',
      aisle: 'Aisle 13 - Cookware',
      notes: 'Keeps tacos upright during plating',
      purchased: false,
      priority: 'backup'
    }
  ]
};
