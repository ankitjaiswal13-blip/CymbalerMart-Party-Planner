import React, { useState } from 'react';
import { 
  Utensils, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  Wine, 
  Calendar, 
  ChefHat,
  Check
} from 'lucide-react';
import { MenuItem, TimelineTask } from '../types';

interface MenuTimelineViewProps {
  menu: MenuItem[];
  timeline: TimelineTask[];
}

export const MenuTimelineView: React.FC<MenuTimelineViewProps> = ({ menu, timeline }) => {
  const [activeTab, setActiveTab] = useState<'menu' | 'timeline'>('menu');
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  const toggleTask = (taskKey: string) => {
    setCompletedTasks((prev) => ({
      ...prev,
      [taskKey]: !prev[taskKey]
    }));
  };

  const getMenuTypeBadge = (type: MenuItem['type']) => {
    switch (type) {
      case 'cocktail':
        return <span className="bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[10px] font-semibold px-2 py-0.5 rounded-md uppercase">Signature Cocktail</span>;
      case 'mocktail':
        return <span className="bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] font-semibold px-2 py-0.5 rounded-md uppercase">Mocktail Refresher</span>;
      case 'main':
        return <span className="bg-blue-500/15 text-blue-300 border border-blue-500/30 text-[10px] font-semibold px-2 py-0.5 rounded-md uppercase">Main Course</span>;
      case 'appetizer':
        return <span className="bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[10px] font-semibold px-2 py-0.5 rounded-md uppercase">Appetizer / Small Bite</span>;
      case 'dessert':
        return <span className="bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[10px] font-semibold px-2 py-0.5 rounded-md uppercase">Sweet / Dessert</span>;
      default:
        return <span className="bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-md uppercase">{type}</span>;
    }
  };

  return (
    <div id="menu-timeline-view" className="bg-[#111C35] rounded-2xl border border-slate-700 shadow-xl p-5 sm:p-7 mb-8">
      
      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-800 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('menu')}
            className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold tracking-tight transition cursor-pointer border ${
              activeTab === 'menu'
                ? 'bg-slate-900 text-cyan-400 border-cyan-500/50 shadow-sm'
                : 'text-slate-300 bg-slate-900/60 hover:bg-slate-800 border-slate-700 hover:text-white'
            }`}
          >
            <ChefHat className="w-4 h-4 text-cyan-400" />
            <span>Curated Menu & Recipes ({menu?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold tracking-tight transition cursor-pointer border ${
              activeTab === 'timeline'
                ? 'bg-slate-900 text-cyan-400 border-cyan-500/50 shadow-sm'
                : 'text-slate-300 bg-slate-900/60 hover:bg-slate-800 border-slate-700 hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4 text-cyan-400" />
            <span>Host Prep Timeline</span>
          </button>
        </div>
      </div>

      {/* Tab Content: Menu */}
      {activeTab === 'menu' && (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {menu && menu.length > 0 ? (
            menu.map((dish, idx) => (
              <div
                key={idx}
                className="bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h4 className="font-bold text-base text-white tracking-tight">
                      {dish.name}
                    </h4>
                    {getMenuTypeBadge(dish.type)}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 font-normal leading-relaxed mb-3">
                    {dish.description}
                  </p>

                  {/* Ingredients */}
                  {dish.ingredients && dish.ingredients.length > 0 && (
                    <div className="mb-3">
                      <div className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider mb-1.5">
                        Key Ingredients:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {dish.ingredients.map((ing, i) => (
                          <span
                            key={i}
                            className="text-xs bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800 text-slate-200 font-medium"
                          >
                            {ing}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 font-medium pt-2.5 border-t border-slate-800 mt-2">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    {dish.prepTime}
                  </span>
                  <span>Servings: <strong className="font-semibold text-cyan-400">{dish.servings}</strong></span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center py-8 text-slate-500 font-medium text-xs">
              No menu items defined yet.
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Prep Timeline */}
      {activeTab === 'timeline' && (
        <div className="mt-5 space-y-6">
          {timeline && timeline.length > 0 ? (
            timeline.map((step, idx) => (
              <div key={idx} className="relative pl-6 sm:pl-8 border-l-2 border-slate-700 space-y-2">
                
                {/* Milestone dot */}
                <div className="absolute -left-[7px] top-0 w-3.5 h-3.5 rounded-full bg-cyan-400 border-2 border-slate-900" />

                <h4 className="font-bold text-sm sm:text-base text-white tracking-tight flex items-center gap-2">
                  {step.timeframe}
                </h4>

                <div className="space-y-2 pt-1">
                  {step.tasks.map((task, taskIdx) => {
                    const taskKey = `${idx}-${taskIdx}`;
                    const isDone = !!completedTasks[taskKey];

                    return (
                      <div
                        key={taskIdx}
                        onClick={() => toggleTask(taskKey)}
                        className={`flex items-start space-x-3 p-3 rounded-xl border transition cursor-pointer ${
                          isDone
                            ? 'bg-slate-950/40 border-slate-800 opacity-60'
                            : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center border transition mt-0.5 shrink-0 ${
                            isDone
                              ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                              : 'bg-slate-950 border-slate-700'
                          }`}
                        >
                          {isDone && <Check className="w-3.5 h-3.5 stroke-[2.5] text-slate-950" />}
                        </div>

                        <span
                          className={`text-xs sm:text-sm text-slate-200 font-medium leading-relaxed ${
                            isDone ? 'line-through text-slate-500 font-normal' : ''
                          }`}
                        >
                          {task}
                        </span>
                      </div>
                    );
                  })}
                </div>

              </div>
            ))
          ) : (
            <div className="text-center py-8 text-slate-500 font-medium text-xs">
              No timeline defined yet.
            </div>
          )}
        </div>
      )}

    </div>
  );
};
