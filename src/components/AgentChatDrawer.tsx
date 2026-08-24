import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  Plus, 
  HelpCircle, 
  Loader2,
  DollarSign,
  Utensils,
  Lightbulb,
  Check
} from 'lucide-react';
import { ChatAgentMessage, PartyPlan, ShoppingItem, ItemCategory } from '../types';
import { formatCurrency } from '../utils/formatters';

interface AgentChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PartyPlan;
  onAddSuggestedItem: (item: Omit<ShoppingItem, 'id' | 'purchased'>) => void;
}

const QUICK_QUESTIONS = [
  '🏬 Where can I find items in store aisles?',
  '💰 Suggest CymbalMart Select budget swaps',
  '🥑 Vegan & dairy-free substitute ideas',
  '🧊 Ice & drink math for our party guests',
  '🍸 Signature mocktail or drink variation',
  '🛒 What are the top member deals for this theme?'
];

export const AgentChatDrawer: React.FC<AgentChatDrawerProps> = ({
  isOpen,
  onClose,
  plan,
  onAddSuggestedItem,
}) => {
  const [messages, setMessages] = useState<ChatAgentMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content: `Hello! 👋 I'm your CymbalMart Assistant — your AI concierge for "${plan.title}".\n\nI can help you locate items in store aisles, find CymbalMart Select budget swaps, scale quantities for ${plan.guestCount} guests, or suggest dietary substitutions. How can I help you today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputMessage;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatAgentMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/plan/chat-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          message: query.trim(),
          history: messages.slice(-6)
        })
      });

      const data = await response.json();
      if (data.success) {
        const botMsg: ChatAgentMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestedItems: data.suggestedItems
        };
        setMessages((prev) => [...prev, botMsg]);
      } else {
        throw new Error(data.error || 'Failed to get response');
      }
    } catch (err: any) {
      const errorMsg: ChatAgentMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `Sorry, I encountered a brief issue: ${err.message || 'Please check your connection and try again.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSuggested = (item: any, key: string) => {
    onAddSuggestedItem({
      name: item.name,
      category: item.category as ItemCategory,
      quantity: item.quantity || 1,
      unit: item.unit || 'pack',
      estimatedPrice: item.estimatedPrice || 5,
      storeRecommended: item.storeRecommended || 'CymbalMart Supercenter',
      notes: item.notes || 'Added from CymbalMart Assistant recommendation',
      priority: 'nice_to_have'
    });
    setAddedItems((prev) => ({ ...prev, [key]: true }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-slate-950/80 backdrop-blur-sm transition-opacity">
      <div 
        id="cymbalmart-assistant-drawer"
        className="w-full max-w-md bg-[#111C35] h-full shadow-2xl flex flex-col justify-between border-l border-slate-700 animate-in slide-in-from-right duration-300"
      >
        
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white tracking-tight flex items-center gap-1.5">
                CymbalMart Assistant
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
                </span>
              </h3>
              <p className="text-[11px] font-normal text-slate-400 flex items-center gap-1">
                <span>Customer AI Concierge</span>
                <span>•</span>
                <span className="truncate max-w-[170px] text-cyan-300">{plan.title}</span>
              </p>
            </div>
          </div>

          <button
            id="close-cymbalmart-assistant-btn"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-3 py-2.5 bg-slate-900/60 border-b border-slate-800 overflow-x-auto flex space-x-2 no-scrollbar">
          {QUICK_QUESTIONS.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(q)}
              disabled={isLoading}
              className="text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-3 py-1 rounded-lg border border-slate-700 whitespace-nowrap transition cursor-pointer shrink-0 disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Messages List */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950/40">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed border ${
                    isUser
                      ? 'bg-cyan-500/20 text-white border-cyan-500/40 rounded-tr-none font-medium'
                      : 'bg-slate-900 text-slate-200 border-slate-800 rounded-tl-none font-normal'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {/* Suggested Items to add to shopping list */}
                  {msg.suggestedItems && msg.suggestedItems.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-800 space-y-2">
                      <div className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-cyan-400" />
                        Suggested List Additions:
                      </div>
                      {msg.suggestedItems.map((item, itemIdx) => {
                        const itemKey = `${msg.id}-${itemIdx}`;
                        const isAdded = !!addedItems[itemKey];

                        return (
                          <div
                            key={itemIdx}
                            className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs gap-2"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-white truncate">
                                {item.name}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {item.quantity} {item.unit} • {formatCurrency(item.estimatedPrice)} @ {item.storeRecommended}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleAddSuggested(item, itemKey)}
                              disabled={isAdded}
                              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer transition border uppercase ${
                                isAdded
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                  : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 border-cyan-400 shadow-sm'
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="w-3 h-3 stroke-[2.5]" />
                                  <span>Added</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3 h-3 stroke-[2.5]" />
                                  <span>Add</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-500 mt-1 px-1">{msg.timestamp}</span>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center space-x-2 text-xs font-medium text-slate-300 bg-slate-900 p-3 rounded-2xl rounded-tl-none border border-slate-800 w-fit">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
              <span>CymbalMart Assistant is checking store aisles & recommendations...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3.5 bg-slate-900 border-t border-slate-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center space-x-2"
          >
            <input
              id="cymbalmart-assistant-input"
              type="text"
              placeholder="Ask about aisles, brand swaps, mocktails, math..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={isLoading}
              className="flex-1 px-3.5 py-2 text-sm font-medium bg-slate-950 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400 outline-none transition"
            />
            <button
              id="send-cymbalmart-assistant-msg-btn"
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="p-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold disabled:opacity-40 transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
