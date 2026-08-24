import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Store, 
  CheckSquare, 
  Plus, 
  SlidersHorizontal,
  ChevronDown,
  Sparkles,
  ShoppingBag,
  ListOrdered,
  Layers,
  ArrowUpDown,
  MapPin,
  TrendingDown,
  TrendingUp,
  Percent
} from 'lucide-react';
import { ShoppingItem, ItemCategory, PriorityLevel, PartyPlan } from '../types';
import { ShoppingItemRow } from './ShoppingItemRow';
import { CATEGORY_LABELS, formatCurrency } from '../utils/formatters';

interface ShoppingListViewProps {
  items: ShoppingItem[];
  plan?: PartyPlan;
  onTogglePurchased: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onUpdateItem: (updated: ShoppingItem) => void;
  onOpenAddItemModal: () => void;
  onMarkAllPurchased: () => void;
  onUncheckAll: () => void;
  onOpenNavigator?: () => void;
  onScaleFoodQuantities?: (factor: number) => void;
  onAutoAlignBudget?: () => void;
  onApplyAllBrandSwaps?: () => void;
}

type GroupByOption = 'category' | 'store' | 'priority' | 'none';
type FilterStatus = 'all' | 'pending' | 'purchased';

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({
  items,
  plan,
  onTogglePurchased,
  onDeleteItem,
  onUpdateItem,
  onOpenAddItemModal,
  onMarkAllPurchased,
  onUncheckAll,
  onOpenNavigator,
  onScaleFoodQuantities,
  onAutoAlignBudget,
  onApplyAllBrandSwaps,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStore, setSelectedStore] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [groupBy, setGroupBy] = useState<GroupByOption>('category');

  // Extract unique stores
  const uniqueStores = useMemo(() => {
    const stores = new Set<string>();
    items.forEach((item) => {
      if (item.storeRecommended) {
        stores.add(item.storeRecommended.trim());
      }
    });
    return Array.from(stores).sort();
  }, [items]);

  // Filtered items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Search query
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.storeRecommended.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      // Category filter
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;

      // Store filter
      const matchesStore = selectedStore === 'all' || item.storeRecommended === selectedStore;

      // Status filter
      const matchesStatus =
        filterStatus === 'all' ||
        (filterStatus === 'pending' && !item.purchased) ||
        (filterStatus === 'purchased' && item.purchased);

      return matchesSearch && matchesCategory && matchesStore && matchesStatus;
    });
  }, [items, searchQuery, selectedCategory, selectedStore, filterStatus]);

  // Grouped items mapping
  const groupedData = useMemo(() => {
    if (groupBy === 'none') {
      return { 'All Items': filteredItems };
    }

    const map: Record<string, ShoppingItem[]> = {};

    if (groupBy === 'category') {
      filteredItems.forEach((item) => {
        const catInfo = CATEGORY_LABELS[item.category];
        const groupTitle = catInfo ? catInfo.label : 'Other Items';
        if (!map[groupTitle]) map[groupTitle] = [];
        map[groupTitle].push(item);
      });
    } else if (groupBy === 'store') {
      filteredItems.forEach((item) => {
        const groupTitle = item.storeRecommended || 'Unassigned Store';
        if (!map[groupTitle]) map[groupTitle] = [];
        map[groupTitle].push(item);
      });
    } else if (groupBy === 'priority') {
      const priorityOrder: Record<PriorityLevel, string> = {
        must_have: '⭐ Critical / Must Haves',
        nice_to_have: '✨ Nice to Have / Enhancements',
        backup: '📦 Backup / Secondary'
      };
      filteredItems.forEach((item) => {
        const title = priorityOrder[item.priority] || 'Other';
        if (!map[title]) map[title] = [];
        map[title].push(item);
      });
    }

    return map;
  }, [filteredItems, groupBy]);

  const totalFilteredCost = filteredItems.reduce(
    (sum, item) => sum + (item.actualPrice !== undefined ? item.actualPrice : item.estimatedPrice),
    0
  );

  const totalListCost = items.reduce(
    (sum, item) => sum + (item.actualPrice !== undefined ? item.actualPrice : item.estimatedPrice),
    0
  );

  const budgetLimit = plan?.budgetLimit || 150;
  const guestCount = plan?.guestCount || 10;
  const budgetDiff = budgetLimit - totalListCost;
  const isOverBudget = budgetDiff < 0;
  const costPerGuest = totalListCost / Math.max(1, guestCount);

  const totalPurchasedInList = items.filter((i) => i.purchased).length;

  return (
    <div id="shopping-list-view" className="bg-[#111C35] rounded-2xl border border-slate-800 shadow-xl shadow-slate-950/40 p-5 sm:p-7 mb-8">
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-slate-800">
        
        <div>
          <div className="flex items-center space-x-2.5">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Interactive Shopping Checklist
            </h2>
            <span className="bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              {filteredItems.length} items
            </span>
          </div>
          <p className="text-xs sm:text-sm font-normal text-slate-400 mt-1">
            Use inline + / - quantity steppers on each row to instantly adjust servings and auto-recalculate budget totals.
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenNavigator && (
            <button
              id="btn-open-store-aisle-map"
              onClick={onOpenNavigator}
              className="inline-flex items-center px-3.5 py-2 text-xs sm:text-sm font-semibold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-xl transition-all cursor-pointer"
            >
              <MapPin className="w-4 h-4 mr-1.5 text-cyan-400" />
              Aisle Map & Deals
            </button>
          )}

          <button
            id="btn-add-item"
            onClick={onOpenAddItemModal}
            className="inline-flex items-center px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-xl shadow-md shadow-cyan-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 mr-1 stroke-[2.5]" />
            Add Custom Item
          </button>

          <div className="relative inline-block text-left">
            <button
              onClick={totalPurchasedInList === items.length ? onUncheckAll : onMarkAllPurchased}
              className="inline-flex items-center px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all cursor-pointer"
            >
              <CheckSquare className="w-3.5 h-3.5 mr-1.5 text-cyan-400" />
              <span>{totalPurchasedInList === items.length ? 'Uncheck All' : 'Mark All Bought'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Live Auto-Recalculating Budget Banner */}
      <div className="mt-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
        <div className="flex items-center gap-3.5 flex-wrap">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Live Total:</span>
            <span className={`text-xl font-bold ${isOverBudget ? 'text-rose-400' : 'text-white'}`}>
              {formatCurrency(totalListCost)}
            </span>
          </div>

          <div className="h-4 w-px bg-slate-800 hidden sm:block"></div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Budget Cap:</span>
            <span className="text-sm font-semibold text-slate-200">{formatCurrency(budgetLimit)}</span>
          </div>

          <div className="h-4 w-px bg-slate-800 hidden sm:block"></div>

          <div className="flex items-center space-x-1.5">
            {isOverBudget ? (
              <span className="bg-rose-500/15 text-rose-300 text-xs font-semibold px-2.5 py-1 rounded-lg border border-rose-500/30 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {formatCurrency(Math.abs(budgetDiff))} Over Cap
              </span>
            ) : (
              <span className="bg-emerald-500/15 text-emerald-300 text-xs font-semibold px-2.5 py-1 rounded-lg border border-emerald-500/30 flex items-center gap-1">
                <TrendingDown className="w-3 h-3" />
                {formatCurrency(budgetDiff)} Under Cap
              </span>
            )}
          </div>

          <div className="text-xs font-normal text-slate-400">
            ({formatCurrency(costPerGuest)} / guest)
          </div>
        </div>

        {/* Quick Bulk Recalculation Modifiers */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-semibold uppercase text-slate-400">Quick Scale:</span>
          {onScaleFoodQuantities && (
            <>
              <button
                type="button"
                id="btn-quick-scale-down-10"
                onClick={() => onScaleFoodQuantities(0.9)}
                className="px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg transition cursor-pointer"
                title="Trim food/drink quantities by 10% to lower budget"
              >
                -10% Trim
              </button>
              <button
                type="button"
                id="btn-quick-scale-up-10"
                onClick={() => onScaleFoodQuantities(1.1)}
                className="px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-lg transition cursor-pointer"
                title="Add 10% extra buffer to food/drink quantities"
              >
                +10% Buffer
              </button>
            </>
          )}

          {isOverBudget && onAutoAlignBudget && (
            <button
              type="button"
              id="btn-quick-auto-align"
              onClick={onAutoAlignBudget}
              className="px-3 py-1 text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg transition cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Auto-Align
            </button>
          )}

          {onApplyAllBrandSwaps && (
            <button
              type="button"
              id="btn-quick-brand-swaps"
              onClick={onApplyAllBrandSwaps}
              className="px-3 py-1 text-xs font-medium bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 rounded-lg transition cursor-pointer"
              title="Swap all brand-name items to CymbalMart Select for instant savings"
            >
              Brand Swaps
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="pt-4 pb-2 space-y-3">
        
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          
          {/* Search bar */}
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search items, ingredients, stores, or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm font-normal text-white bg-slate-900/80 border border-slate-800 rounded-xl focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 outline-none transition placeholder:text-slate-500"
            />
          </div>

          {/* Group By selector */}
          <div className="sm:col-span-3 flex items-center bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <Layers className="w-4 h-4 text-cyan-400 mr-2 shrink-0" />
            <span className="font-semibold text-slate-400 mr-2">Group:</span>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as GroupByOption)}
              className="w-full bg-transparent font-medium text-white outline-none cursor-pointer"
            >
              <option value="category" className="bg-slate-900 text-white">By Department / Category</option>
              <option value="store" className="bg-slate-900 text-white">By Store (Aisle Routing)</option>
              <option value="priority" className="bg-slate-900 text-white">By Priority (Must-Haves)</option>
              <option value="none" className="bg-slate-900 text-white">Flat List</option>
            </select>
          </div>

          {/* Store filter */}
          <div className="sm:col-span-3 flex items-center bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <Store className="w-4 h-4 text-blue-400 mr-2 shrink-0" />
            <span className="font-semibold text-slate-400 mr-2">Store:</span>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="w-full bg-transparent font-medium text-white outline-none cursor-pointer truncate"
            >
              <option value="all" className="bg-slate-900 text-white">All Stores ({uniqueStores.length})</option>
              {uniqueStores.map((store) => (
                <option key={store} value={store} className="bg-slate-900 text-white">{store}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Secondary Filter Chips: Status & Category */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          
          {/* Status Tabs */}
          <div className="inline-flex p-1 bg-slate-900/80 border border-slate-800 rounded-xl text-xs font-medium text-slate-300">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                filterStatus === 'all' ? 'bg-cyan-500 text-slate-950 font-bold' : 'hover:text-white'
              }`}
            >
              All ({items.length})
            </button>
            <button
              onClick={() => setFilterStatus('pending')}
              className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                filterStatus === 'pending' ? 'bg-cyan-500 text-slate-950 font-bold' : 'hover:text-white'
              }`}
            >
              To Buy ({items.filter((i) => !i.purchased).length})
            </button>
            <button
              onClick={() => setFilterStatus('purchased')}
              className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                filterStatus === 'purchased' ? 'bg-cyan-500 text-slate-950 font-bold' : 'hover:text-white'
              }`}
            >
              Purchased ({totalPurchasedInList})
            </button>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto py-1">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              All
            </button>
            {Object.entries(CATEGORY_LABELS).map(([catKey, catVal]) => (
              <button
                key={catKey}
                onClick={() => setSelectedCategory(selectedCategory === catKey ? 'all' : catKey)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                  selectedCategory === catKey
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                {catVal.label.split(' ')[0]}
              </button>
            ))}
          </div>

        </div>

      </div>

      {/* Item Groups Container */}
      <div className="mt-4 space-y-6">
        {Object.keys(groupedData).length === 0 || filteredItems.length === 0 ? (
          <div className="text-center py-12 px-4 bg-slate-900/50 rounded-2xl border border-dashed border-slate-800">
            <ShoppingBag className="w-12 h-12 mx-auto text-slate-600 mb-2" />
            <h3 className="text-base font-semibold text-white tracking-tight">No items match your filter</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto font-normal">
              Try adjusting your search keywords, switching categories, or click below to add a custom item.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedStore('all');
                setFilterStatus('all');
              }}
              className="mt-3 text-xs font-semibold text-cyan-400 hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          (Object.entries(groupedData) as [string, ShoppingItem[]][]).map(([groupTitle, groupItems]) => {
            const groupTotal = groupItems.reduce(
              (sum, item) => sum + (item.actualPrice !== undefined ? item.actualPrice : item.estimatedPrice),
              0
            );
            const groupPurchased = groupItems.filter((i) => i.purchased).length;

            return (
              <div key={groupTitle} className="space-y-2.5">
                
                {/* Group Heading */}
                <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-800">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-sm sm:text-base text-white tracking-tight">
                      {groupTitle}
                    </h3>
                    <span className="text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded-full">
                      {groupPurchased}/{groupItems.length}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-cyan-300">
                    Est: {formatCurrency(groupTotal)}
                  </div>
                </div>

                {/* Items in this group */}
                <div className="space-y-2.5">
                  {groupItems.map((item) => (
                    <ShoppingItemRow
                      key={item.id}
                      item={item}
                      onTogglePurchased={onTogglePurchased}
                      onDeleteItem={onDeleteItem}
                      onUpdateItem={onUpdateItem}
                    />
                  ))}
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Bottom Summary Bar */}
      <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs sm:text-sm font-medium text-slate-400 gap-2">
        <div>
          Showing <span className="font-semibold text-cyan-300">{filteredItems.length}</span> of{' '}
          <span className="font-semibold text-white">{items.length}</span> total items
        </div>
        <div className="flex items-center space-x-4">
          <span>
            Purchased: <strong className="text-emerald-400 font-semibold">{totalPurchasedInList}</strong>
          </span>
          <span>
            Filtered Total: <strong className="text-white font-semibold">{formatCurrency(totalFilteredCost)}</strong>
          </span>
        </div>
      </div>

    </div>
  );
};
