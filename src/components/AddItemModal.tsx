import React, { useState } from 'react';
import { X, Plus, Sparkles, MapPin, Tag } from 'lucide-react';
import { ShoppingItem, ItemCategory, PriorityLevel } from '../types';
import { CATEGORY_LABELS } from '../utils/formatters';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddItem: (item: Omit<ShoppingItem, 'id' | 'purchased'>) => void;
}

export const AddItemModal: React.FC<AddItemModalProps> = ({
  isOpen,
  onClose,
  onAddItem,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('food_fresh');
  const [quantity, setQuantity] = useState<number>(1);
  const [unit, setUnit] = useState('pack');
  const [estimatedPrice, setEstimatedPrice] = useState<number>(5.99);
  const [storeRecommended, setStoreRecommended] = useState('Local Supermarket');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('must_have');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddItem({
      name: name.trim(),
      category,
      quantity: Number(quantity) || 1,
      unit: unit.trim() || 'item',
      estimatedPrice: Number(estimatedPrice) || 0,
      storeRecommended: storeRecommended.trim() || 'General Store',
      notes: notes.trim(),
      priority,
      isCustom: true,
    });

    // Reset & close
    setName('');
    setQuantity(1);
    setEstimatedPrice(5.99);
    setNotes('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div 
        id="add-item-modal"
        className="w-full max-w-lg bg-[#111C35] rounded-2xl shadow-2xl border border-slate-700 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white tracking-tight">Add Custom Item to Shopping List</h3>
              <p className="text-xs font-normal text-slate-400">Add grocery, beverage, decor, or party supply</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Item Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Sriracha Mayo Dip, Extra Ice Bags, Cocktail Umbrellas"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm font-medium bg-slate-950 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400 outline-none transition"
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Department / Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full px-3 py-2 text-sm font-medium bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-400 outline-none transition"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k} className="bg-slate-900 text-white">{v.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full px-3 py-2 text-sm font-medium bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-400 outline-none transition"
              >
                <option value="must_have" className="bg-slate-900 text-white">Must Have (Critical)</option>
                <option value="nice_to_have" className="bg-slate-900 text-white">Nice to Have (Optional)</option>
                <option value="backup" className="bg-slate-900 text-white">Backup / Emergency</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Quantity
              </label>
              <input
                type="number"
                step="any"
                min="0.1"
                value={quantity}
                onChange={(e) => setQuantity(parseFloat(e.target.value) || 1)}
                className="w-full px-3 py-2 text-sm font-medium bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-400 outline-none transition"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Unit
              </label>
              <input
                type="text"
                placeholder="pack, lbs, bottles"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2 text-sm font-medium bg-slate-950 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400 outline-none transition"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Est. Cost ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={estimatedPrice}
                onChange={(e) => setEstimatedPrice(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-medium bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-400 outline-none transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Recommended Store / Retailer
            </label>
            <input
              type="text"
              placeholder="e.g. Costco, Trader Joe's, Target, Local Market, Liquor Store"
              value={storeRecommended}
              onChange={(e) => setStoreRecommended(e.target.value)}
              className="w-full px-3 py-2 text-sm font-medium bg-slate-950 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400 outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Notes / Special Instructions (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Gluten-free brand, buy 2 days before event"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm font-normal bg-slate-950 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400 outline-none transition"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition cursor-pointer uppercase tracking-tight"
            >
              Add Item
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
