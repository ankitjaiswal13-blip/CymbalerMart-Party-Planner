import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  Users, 
  Clock, 
  DollarSign, 
  MapPin, 
  Check, 
  Lightbulb, 
  Loader2,
  PartyPopper
} from 'lucide-react';
import { PartyPlannerRequest } from '../types';
import { formatCurrency } from '../utils/formatters';

interface PartyCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGeneratePlan: (req: PartyPlannerRequest) => Promise<void>;
  isGenerating: boolean;
}

const OCCASIONS = [
  'Birthday Celebration',
  'Weekend Gathering / Mixer',
  'Backyard BBQ & Cookout',
  'Craft Cocktail & Tapas Night',
  'Housewarming Party',
  'Kids / Family Birthday',
  'Game Night & Snack Bar',
  'Holiday / NYE Party',
  'Dinner & Wine Tasting',
  'Graduation / Milestone',
  'Game Day / Superbowl Tailgate'
];

const THEME_IDEAS = [
  'Vibrant Mexican Taco & Margarita Bar',
  'Cozy Italian Trattoria & Pasta Night',
  'Smoky Texas BBQ & Craft Beer Garden',
  'Artisan Charcuterie, Wine & Fondue',
  'Neon 80s Retro Arcade Party',
  'Tropical Tiki Luau & Punch Bowl',
  'Gatsby Glam Speakeasy & Champagne',
  'Mediterranean Mezze & Sangria Patio',
  'Superhero Comic Book Academy',
  'Asian Dumpling & Boba Tea Lounge'
];

const DIETARY_OPTIONS = [
  'Vegetarian Options',
  'Vegan Options',
  'Gluten-Free Tortillas/Crackers',
  'Dairy-Free Alternatives',
  'Nut-Free Safe',
  'Non-Alcoholic Mocktails Focus',
  'Pescatarian Friendly',
  'Low-Sugar Options',
  'Halal Friendly',
  'Kosher Style'
];

const VENUES = [
  'Home Living Room & Kitchen',
  'Backyard Patio & Lawn',
  'Rooftop Deck',
  'Public Park / Pavilion',
  'Apartment Lounge',
  'Rented Event Hall'
];

const ROTATING_TIPS = [
  'Calculating drink consumption curves (2 drinks 1st hour, 1 drink/hr after)...',
  'Estimating fresh proteins, produce, and side portions for crowd sizes...',
  'Determining ice chilling requirements (1.5 lbs/person formula)...',
  'Matching ingredients to store departments for optimal shopping routes...',
  'Balancing cocktail mixers, garnishes, and mocktail alternatives...',
  'Formulating prep timeline countdown tasks...'
];

export const PartyCreatorModal: React.FC<PartyCreatorModalProps> = ({
  isOpen,
  onClose,
  onGeneratePlan,
  isGenerating,
}) => {
  const [occasion, setOccasion] = useState('Birthday Celebration');
  const [theme, setTheme] = useState('Vibrant Mexican Taco & Margarita Bar');
  const [guestCount, setGuestCount] = useState<number>(16);
  const [durationHours, setDurationHours] = useState<number>(4);
  const [budgetLimit, setBudgetLimit] = useState<number>(250);
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>([
    'Vegetarian Options',
    'Gluten-Free Tortillas/Crackers'
  ]);
  const [vibe, setVibe] = useState('Festive, lively, warm lighting, upbeat playlist');
  const [venue, setVenue] = useState('Home Living Room & Kitchen');
  const [notes, setNotes] = useState('');
  const [tipIndex, setTipIndex] = useState(0);

  React.useEffect(() => {
    if (isGenerating) {
      const interval = setInterval(() => {
        setTipIndex((prev) => (prev + 1) % ROTATING_TIPS.length);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [isGenerating]);

  if (!isOpen) return null;

  const toggleDietary = (opt: string) => {
    if (dietaryPreferences.includes(opt)) {
      setDietaryPreferences(dietaryPreferences.filter((p) => p !== opt));
    } else {
      setDietaryPreferences([...dietaryPreferences, opt]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onGeneratePlan({
      occasion,
      theme,
      guestCount,
      durationHours,
      budgetLimit,
      dietaryPreferences,
      vibe,
      venue,
      notes
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div 
        id="party-creator-modal"
        className="w-full max-w-2xl bg-[#111C35] rounded-2xl shadow-2xl border border-slate-700 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        
        {/* Modal Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <PartyPopper className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg sm:text-xl text-white tracking-tight flex items-center gap-2">
                Design New Party with AI Agent
              </h3>
              <p className="text-xs text-slate-400 font-normal">
                Calculates precise portions, store shopping checklists & prep schedule
              </p>
            </div>
          </div>

          {!isGenerating && (
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {isGenerating ? (
          <div className="p-12 text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mx-auto animate-bounce">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <div className="space-y-2">
              <h4 className="text-xl font-bold text-white tracking-tight">
                Crafting Your Party & Shopping Plan...
              </h4>
              <p className="text-sm text-slate-300 font-normal max-w-md mx-auto">
                Our catering & shopping agent is running calculations for {guestCount} guests over {durationHours} hours.
              </p>
            </div>
            <div className="bg-slate-900 text-cyan-300 text-xs font-semibold p-4 rounded-xl border border-slate-800 max-w-md mx-auto transition-all duration-300 flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{ROTATING_TIPS[tipIndex]}</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
            
            {/* Occasion & Theme */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-1 border-b border-slate-800">
                <span className="bg-cyan-500/15 text-cyan-300 text-[10px] font-semibold uppercase px-2 py-0.5 rounded border border-cyan-500/30">
                  CUJ Task 1: Define Event
                </span>
                <span className="text-xs font-medium text-slate-400">Party type, theme, budget, guest count & special requests</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Occasion / Event Type
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {OCCASIONS.map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setOccasion(occ)}
                      className={`px-3 py-2 text-xs font-semibold rounded-xl text-left transition border cursor-pointer tracking-tight ${
                        occasion === occ
                          ? 'bg-cyan-500/20 text-white border-cyan-500/50 shadow-sm'
                          : 'bg-slate-900 hover:bg-slate-850 text-slate-300 border-slate-800 hover:text-white'
                      }`}
                    >
                      {occ}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Theme & Culinary Concept
                </label>
                <input
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="e.g. Vibrant Mexican Street Taco Station, Italian Wine & Pasta, Tropical Tiki"
                  className="w-full px-4 py-2.5 text-sm font-medium bg-slate-950 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400 outline-none transition"
                  required
                />
                
                {/* Quick Theme Ideas */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400 font-medium mr-1">Inspirations:</span>
                  {THEME_IDEAS.slice(0, 4).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTheme(t)}
                      className="text-[11px] font-medium bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 px-2.5 py-0.5 rounded-lg border border-slate-800 transition cursor-pointer"
                    >
                      {t.split(' ')[0]} {t.split(' ')[1]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sliders: Guests, Duration, Budget */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 bg-slate-900 rounded-xl border border-slate-800">
              
              {/* Guest Count */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-cyan-400" />
                    Guests
                  </span>
                  <span className="text-sm font-bold text-cyan-300 bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-700">
                    {guestCount}
                  </span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="100"
                  step="2"
                  value={guestCount}
                  onChange={(e) => setGuestCount(parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>4 guests</span>
                  <span>100 guests</span>
                </div>
              </div>

              {/* Duration */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    Duration
                  </span>
                  <span className="text-sm font-bold text-cyan-300 bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-700">
                    {durationHours} hrs
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="8"
                  step="0.5"
                  value={durationHours}
                  onChange={(e) => setDurationHours(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>1 hr</span>
                  <span>8 hrs</span>
                </div>
              </div>

              {/* Budget Limit */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
                    Budget
                  </span>
                  <span className="text-sm font-bold text-cyan-300 bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-700">
                    {formatCurrency(budgetLimit)}
                  </span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="1000"
                  step="20"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>$60</span>
                  <span>$1000+</span>
                </div>
              </div>

            </div>

            {/* Dietary Needs */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Dietary Options & Inclusions
              </label>
              <div className="flex flex-wrap gap-2">
                {DIETARY_OPTIONS.map((diet) => {
                  const isSelected = dietaryPreferences.includes(diet);
                  return (
                    <button
                      key={diet}
                      type="button"
                      onClick={() => toggleDietary(diet)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition border cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-500/20 text-white border-cyan-500/50'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-850 hover:text-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] text-cyan-400" />}
                      <span>{diet}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Venue & Vibe */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Venue Setting
                </label>
                <select
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-medium bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-cyan-400 outline-none transition"
                >
                  {VENUES.map((v) => (
                    <option key={v} value={v} className="bg-slate-900 text-white">{v}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Atmosphere / Vibe
                </label>
                <input
                  type="text"
                  value={vibe}
                  onChange={(e) => setVibe(e.target.value)}
                  placeholder="e.g. Relaxed, Candlelit, High-energy, Family-friendly"
                  className="w-full px-3.5 py-2.5 text-sm font-medium bg-slate-950 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400 outline-none transition"
                />
              </div>
            </div>

            {/* Special Instructions */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Special Requests or Notes for Shopping Agent (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Include recipe for a signature non-alcoholic drink, prioritize Costco for drinks, limit cooking prep time to under 45 minutes"
                rows={2}
                className="w-full px-3.5 py-2 text-sm font-normal bg-slate-950 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400 outline-none transition"
              />
            </div>

            {/* Submit Actions */}
            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isGenerating}
                className="px-6 py-2.5 text-xs sm:text-sm font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-xl shadow-sm transition cursor-pointer flex items-center gap-2 uppercase tracking-tight"
              >
                <Sparkles className="w-4 h-4" />
                <span>Generate Plan & Shopping List</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
