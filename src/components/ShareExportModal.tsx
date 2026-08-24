import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Printer, 
  Download, 
  Share2, 
  FileText,
  Smartphone
} from 'lucide-react';
import { PartyPlan } from '../types';
import { generateShareableText } from '../utils/formatters';

interface ShareExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PartyPlan;
}

export const ShareExportModal: React.FC<ShareExportModalProps> = ({
  isOpen,
  onClose,
  plan,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const formattedText = generateShareableText(plan);

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(formattedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(plan, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${plan.title.replace(/\s+/g, '_')}_PartyPlan.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div 
        id="share-export-modal"
        className="w-full max-w-2xl bg-[#111C35] rounded-2xl shadow-2xl border border-slate-700 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white tracking-tight">Export & Share Shopping List</h3>
              <p className="text-xs text-slate-400 font-normal">Share with co-hosts, family, or take to the grocery store</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          
          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={handleCopyText}
              className={`p-3.5 rounded-xl border font-semibold text-xs flex flex-col items-center justify-center gap-1.5 transition cursor-pointer tracking-tight ${
                copied
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-sm'
                  : 'bg-slate-900 hover:bg-slate-850 text-slate-200 border-slate-800 hover:border-cyan-500/50'
              }`}
            >
              {copied ? <Check className="w-5 h-5 text-cyan-400" /> : <Copy className="w-5 h-5 text-cyan-400" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy for Notes / WhatsApp'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="p-3.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 text-slate-200 font-semibold text-xs flex flex-col items-center justify-center gap-1.5 transition cursor-pointer hover:border-cyan-500/50 tracking-tight"
            >
              <Printer className="w-5 h-5 text-cyan-400" />
              <span>Print / Save as PDF</span>
            </button>

            <button
              onClick={handleDownloadJSON}
              className="p-3.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 text-slate-200 font-semibold text-xs flex flex-col items-center justify-center gap-1.5 transition cursor-pointer hover:border-cyan-500/50 tracking-tight"
            >
              <Download className="w-5 h-5 text-cyan-400" />
              <span>Download JSON Backup</span>
            </button>
          </div>

          {/* Formatted Text Preview */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              <span>Formatted Text Preview</span>
              <span className="text-[11px] text-slate-400 font-normal">Ready for SMS, WhatsApp, Google Keep, Notes</span>
            </div>
            <textarea
              readOnly
              value={formattedText}
              rows={10}
              className="w-full p-3.5 text-xs font-mono font-normal bg-slate-950 border border-slate-700 rounded-xl text-slate-200 outline-none select-all focus:ring-2 focus:ring-cyan-400"
            />
          </div>

        </div>

        <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition cursor-pointer uppercase tracking-tight"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
