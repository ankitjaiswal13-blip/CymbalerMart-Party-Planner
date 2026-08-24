import React from 'react';
import { 
  X, 
  Sparkles, 
  Users, 
  Clock, 
  DollarSign, 
  Utensils, 
  Wine, 
  Flame, 
  GlassWater,
  ArrowRight
} from 'lucide-react';
import { PRESET_TEMPLATES } from '../data/presets';
import { PresetPartyTemplate } from '../types';
import { formatCurrency } from '../utils/formatters';

interface PresetTemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: PresetPartyTemplate) => void;
}

export const PresetTemplatesModal: React.FC<PresetTemplatesModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
}) => {
  if (!isOpen) return null;

  const getTemplateIcon = (iconName: string) => {
    switch (iconName) {
      case 'Wine':
        return <Wine className="w-5 h-5 text-amber-400" />;
      case 'Flame':
        return <Flame className="w-5 h-5 text-orange-400" />;
      case 'GlassWater':
        return <GlassWater className="w-5 h-5 text-cyan-400" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-purple-400" />;
      default:
        return <Utensils className="w-5 h-5 text-emerald-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div 
        id="preset-templates-modal"
        className="w-full max-w-3xl bg-[#111C35] rounded-2xl shadow-2xl border border-slate-700 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div>
            <h3 className="font-bold text-xl text-white tracking-tight flex items-center gap-2">
              Curated Party Blueprints & Templates
            </h3>
            <p className="text-xs text-slate-400 font-normal mt-0.5">
              Select any pre-calculated party theme for instant shopping checklists & catering math.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PRESET_TEMPLATES.map((tmpl) => (
              <div
                key={tmpl.id}
                onClick={() => onSelectTemplate(tmpl)}
                className="group relative bg-slate-900/90 hover:bg-slate-850 p-5 rounded-xl border border-slate-800 hover:border-cyan-500/50 transition-all duration-200 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center">
                      {getTemplateIcon(tmpl.iconName)}
                    </div>
                    <span className="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {tmpl.badge}
                    </span>
                  </div>

                  <h4 className="font-bold text-base text-white group-hover:text-cyan-300 transition tracking-tight">
                    {tmpl.title}
                  </h4>

                  <p className="text-xs text-slate-300 font-normal mt-1.5 leading-relaxed">
                    {tmpl.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300 font-medium">
                  <div className="flex items-center space-x-3">
                    <span className="flex items-center gap-1 text-slate-200">
                      <Users className="w-3.5 h-3.5 text-cyan-400" />
                      {tmpl.guestCount}
                    </span>
                    <span className="flex items-center gap-1 text-slate-200">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" />
                      {tmpl.durationHours}h
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-cyan-400">
                      <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
                      {formatCurrency(tmpl.budgetLimit)}
                    </span>
                  </div>

                  <div className="flex items-center text-xs font-semibold text-cyan-400 group-hover:text-cyan-300 uppercase tracking-wide">
                    <span>Load</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
