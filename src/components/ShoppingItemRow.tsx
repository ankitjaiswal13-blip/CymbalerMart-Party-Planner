import React, { useState } from 'react';
import { 
  Check, 
  Trash2, 
  Edit2, 
  MapPin, 
  AlertCircle, 
  DollarSign, 
  Plus, 
  Minus,
  Save,
  X,
  Zap,
  Tag
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ShoppingItem, ItemCategory, PriorityLevel } from '../types';
import { formatCurrency, CATEGORY_LABELS } from '../utils/formatters';

interface ShoppingItemRowProps {
  item: ShoppingItem;
  onTogglePurchased: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onUpdateItem: (updated: ShoppingItem) => void;
}

export const ShoppingItemRow: React.FC<ShoppingItemRowProps> = ({
  item,
  onTogglePurchased,
  onDeleteItem,
  onUpdateItem,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(item.name);
  const [editQty, setEditQty] = useState(item.quantity);
  const [editUnit, setEditUnit] = useState(item.unit);
  const [editPrice, setEditPrice] = useState(item.estimatedPrice);
  const [editStore, setEditStore] = useState(item.storeRecommended);
  const [editAisle, setEditAisle] = useState(item.aisle || '');
  const [editCategory, setEditCategory] = useState<ItemCategory>(item.category);
  const [editPriority, setEditPriority] = useState<PriorityLevel>(item.priority);
  const [editNotes, setEditNotes] = useState(item.notes || '');

  const [actualPriceInput, setActualPriceInput] = useState<string>(
    item.actualPrice !== undefined ? item.actualPrice.toString() : ''
  );
  const [isEditingPrice, setIsEditingPrice] = useState(false);

  const handleToggle = () => {
    if (!item.purchased) {
      confetti({
        particleCount: 25,
        spread: 45,
        origin: { y: 0.8 },
        colors: ['#FF6B6B', '#4ECDC4', '#FFE66D', '#2D3436']
      });
    }
    onTogglePurchased(item.id);
  };

  // Quick Quantity Stepper with proportional budget recalculation
  const handleQuickQtyChange = (delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const currentQty = Math.max(0.5, item.quantity);
    const unitPrice = currentQty > 0 ? (item.estimatedPrice / currentQty) : item.estimatedPrice;
    
    // Determine step size (0.5 for small fractional units, 1 for counts)
    const step = item.quantity < 2 && delta < 0 ? 0.5 : 1;
    const nextQty = Math.max(0.5, Math.round((currentQty + delta * step) * 10) / 10);
    
    if (nextQty === currentQty) return;

    const nextEstimatedPrice = Math.round(unitPrice * nextQty * 100) / 100;
    
    // If actual price was set, scale it proportionally too or retain
    let nextActualPrice = item.actualPrice;
    if (item.actualPrice !== undefined && currentQty > 0) {
      const unitActualPrice = item.actualPrice / currentQty;
      nextActualPrice = Math.round(unitActualPrice * nextQty * 100) / 100;
    }

    onUpdateItem({
      ...item,
      quantity: nextQty,
      estimatedPrice: nextEstimatedPrice,
      actualPrice: nextActualPrice
    });
  };

  const handleApplyBrandSwap = () => {
    if (!item.cymbalMartBrandAlternative) return;
    const swap = item.cymbalMartBrandAlternative;
    onUpdateItem({
      ...item,
      name: swap.name,
      estimatedPrice: swap.estimatedPrice,
      notes: (item.notes ? `${item.notes} • ` : '') + `Swapped to CymbalMart Select (Saved $${swap.savings.toFixed(2)})`,
      cymbalMartBrandAlternative: {
        ...swap,
        isApplied: true,
      }
    });

    try {
      confetti({
        particleCount: 30,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#4ECDC4', '#FFE66D']
      });
    } catch (e) {}
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateItem({
      ...item,
      name: editName,
      quantity: editQty,
      unit: editUnit,
      estimatedPrice: editPrice,
      storeRecommended: editStore,
      aisle: editAisle,
      category: editCategory,
      priority: editPriority,
      notes: editNotes,
    });
    setIsEditing(false);
  };

  const handleSaveActualPrice = () => {
    const val = parseFloat(actualPriceInput);
    if (!isNaN(val) && val >= 0) {
      onUpdateItem({ ...item, actualPrice: val });
    } else if (actualPriceInput.trim() === '') {
      const copy = { ...item };
      delete copy.actualPrice;
      onUpdateItem(copy);
    }
    setIsEditingPrice(false);
  };

  const catConfig = CATEGORY_LABELS[item.category] || CATEGORY_LABELS.other;

  if (isEditing) {
    return (
      <form onSubmit={handleSaveEdit} className="bg-slate-900/90 p-4 rounded-xl border border-slate-700 shadow-lg space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">Item Name</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3 py-1.5 text-sm font-medium bg-slate-950 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 outline-none"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">Category</label>
            <select
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value as ItemCategory)}
              className="w-full px-3 py-1.5 text-sm font-medium bg-slate-950 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 outline-none"
            >
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k} className="bg-slate-900 text-white">{v.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">Quantity</label>
            <input
              type="number"
              step="any"
              min="0.1"
              value={editQty}
              onChange={(e) => setEditQty(parseFloat(e.target.value) || 1)}
              className="w-full px-3 py-1.5 text-sm font-medium bg-slate-950 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 outline-none"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">Unit</label>
            <input
              type="text"
              value={editUnit}
              onChange={(e) => setEditUnit(e.target.value)}
              className="w-full px-3 py-1.5 text-sm font-medium bg-slate-950 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 outline-none"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">Est. Price ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={editPrice}
              onChange={(e) => setEditPrice(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-1.5 text-sm font-medium bg-slate-950 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 outline-none"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">Aisle / Dept</label>
            <input
              type="text"
              value={editAisle}
              onChange={(e) => setEditAisle(e.target.value)}
              placeholder="e.g. Aisle 1 - Produce"
              className="w-full px-3 py-1.5 text-sm font-medium bg-slate-950 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">Notes / Tips</label>
          <input
            type="text"
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            placeholder="e.g. Look for organic or buy bulk pack"
            className="w-full px-3 py-1.5 text-sm font-medium bg-slate-950 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 outline-none placeholder:text-slate-500"
          />
        </div>

        <div className="flex items-center justify-end space-x-2 pt-2">
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 border border-slate-700 rounded-lg cursor-pointer flex items-center gap-1 transition-colors"
          >
            <X className="w-3.5 h-3.5" /> Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm cursor-pointer flex items-center gap-1 transition-colors"
          >
            <Save className="w-3.5 h-3.5" /> Save Item
          </button>
        </div>
      </form>
    );
  }

  return (
    <div
      id={`shopping-item-${item.id}`}
      className={`group flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-3.5 rounded-xl border transition-all duration-200 ${
        item.purchased
          ? 'bg-slate-900/40 border-slate-800/60 opacity-50'
          : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 shadow-sm hover:shadow-md'
      }`}
    >
      {/* Left side: Checkbox + Name + Details */}
      <div className="flex items-start sm:items-center space-x-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={handleToggle}
          className={`w-6 h-6 rounded-lg flex items-center justify-center border transition cursor-pointer mt-0.5 sm:mt-0 shrink-0 ${
            item.purchased
              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
              : 'bg-slate-800 border-slate-700 hover:border-cyan-400 text-transparent'
          }`}
          title={item.purchased ? 'Mark as needed' : 'Mark as purchased'}
        >
          {item.purchased && <Check className="w-4 h-4 stroke-[3] text-slate-950" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`font-semibold text-sm sm:text-base text-white tracking-tight ${
                item.purchased ? 'line-through text-slate-500 font-normal' : ''
              }`}
            >
              {item.name}
            </span>

            {/* Priority Indicator */}
            {item.priority === 'nice_to_have' && (
              <span className="text-[10px] font-medium uppercase px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 border border-cyan-500/25">
                Optional
              </span>
            )}
            {item.priority === 'backup' && (
              <span className="text-[10px] font-medium uppercase px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
                Backup
              </span>
            )}

            {/* CymbalMart Select Swap Opportunity Badge */}
            {item.cymbalMartBrandAlternative && !item.cymbalMartBrandAlternative.isApplied && !item.purchased && (
              <button
                type="button"
                onClick={handleApplyBrandSwap}
                className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 px-2 py-0.5 rounded-md border border-cyan-500/30 transition-all cursor-pointer"
                title={`Swap to ${item.cymbalMartBrandAlternative.name} to save $${item.cymbalMartBrandAlternative.savings.toFixed(2)}`}
              >
                <Zap className="w-3 h-3 text-cyan-400" />
                <span>Swap CymbalMart Select (Save ${item.cymbalMartBrandAlternative.savings.toFixed(2)})</span>
              </button>
            )}

            {item.cymbalMartBrandAlternative?.isApplied && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded-md border border-cyan-500/20">
                <Tag className="w-3 h-3 text-cyan-400" />
                <span>CymbalMart Select (Saved ${item.cymbalMartBrandAlternative.savings.toFixed(2)})</span>
              </span>
            )}
          </div>

          {/* Sub-details: Quantity Stepper, Category, Aisle / Store, Notes */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-400 mt-1.5">
            {/* Interactive Quantity Stepper */}
            <div className="inline-flex items-center bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
              <button
                type="button"
                id={`btn-item-qty-minus-${item.id}`}
                onClick={(e) => handleQuickQtyChange(-1, e)}
                disabled={item.quantity <= 0.5 || item.purchased}
                className="px-2 py-0.5 hover:bg-slate-800 text-slate-300 font-bold border-r border-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer text-xs"
                title="Decrease quantity (recalculates budget)"
              >
                <Minus className="w-3 h-3 stroke-[2.5]" />
              </button>
              
              <span className="font-semibold text-white px-2 py-0.5 text-xs min-w-[50px] text-center select-none">
                {item.quantity} {item.unit}
              </span>

              <button
                type="button"
                id={`btn-item-qty-plus-${item.id}`}
                onClick={(e) => handleQuickQtyChange(1, e)}
                disabled={item.purchased}
                className="px-2 py-0.5 hover:bg-slate-800 text-cyan-400 font-bold border-l border-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer text-xs"
                title="Increase quantity (recalculates budget)"
              >
                <Plus className="w-3 h-3 stroke-[2.5]" />
              </button>
            </div>

            <span className={`inline-flex items-center px-2 py-0.5 rounded-md font-medium border border-slate-700 bg-slate-800/80 text-slate-300 text-[11px]`}>
              {catConfig.label}
            </span>

            {item.aisle ? (
              <span className="inline-flex items-center font-medium text-slate-300 bg-slate-800/60 border border-slate-800 px-1.5 py-0.5 rounded text-[11px]">
                <MapPin className="w-3 h-3 mr-1 text-cyan-400" />
                {item.aisle}
              </span>
            ) : (
              <span className="inline-flex items-center font-medium text-slate-400 text-[11px]">
                <MapPin className="w-3 h-3 mr-1 text-cyan-400" />
                {item.storeRecommended}
              </span>
            )}

            {item.notes && (
              <span className="text-slate-400 max-w-xs truncate" title={item.notes}>
                • {item.notes}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right side: Price & Actions */}
      <div className="flex items-center justify-between sm:justify-end space-x-3 mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
        
        {/* Price display & actual price editor */}
        <div className="text-right">
          {isEditingPrice ? (
            <div className="flex items-center space-x-1">
              <span className="text-xs font-semibold text-slate-400">$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={actualPriceInput}
                onChange={(e) => setActualPriceInput(e.target.value)}
                placeholder={item.estimatedPrice.toString()}
                className="w-16 px-1.5 py-0.5 text-xs font-semibold bg-slate-950 border border-slate-700 text-white rounded outline-none"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleSaveActualPrice()}
              />
              <button
                type="button"
                onClick={handleSaveActualPrice}
                className="text-xs font-semibold bg-cyan-400 text-slate-950 px-1.5 py-0.5 rounded hover:bg-cyan-300"
              >
                OK
              </button>
            </div>
          ) : (
            <div 
              onClick={() => setIsEditingPrice(true)}
              className="cursor-pointer group/price flex items-center justify-end gap-1.5"
              title="Click to enter actual amount paid"
            >
              {item.actualPrice !== undefined ? (
                <div>
                  <div className="font-bold text-sm text-cyan-300 flex items-center justify-end">
                    <span>{formatCurrency(item.actualPrice)}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block line-through">
                    est. {formatCurrency(item.estimatedPrice)}
                  </span>
                </div>
              ) : (
                <div className="font-bold text-sm text-white flex items-center justify-end">
                  <span>{formatCurrency(item.estimatedPrice)}</span>
                  <span className="text-[10px] text-slate-500 ml-1 opacity-0 group-hover/price:opacity-100 transition">
                    (est)
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action icons */}
        <div className="flex items-center space-x-1.5">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition cursor-pointer"
            title="Edit Item Details"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteItem(item.id)}
            className="p-1.5 text-slate-400 hover:text-rose-400 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition cursor-pointer"
            title="Remove Item"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
