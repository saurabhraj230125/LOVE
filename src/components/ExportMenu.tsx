import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Printer,
  FileText,
  Copy,
  Database,
  Check,
  ChevronDown,
} from 'lucide-react';

interface ExportMenuProps {
  label?: string;
  onPrintFull: () => void;
  onPrintWorksheet: () => void;
  onDownloadMarkdown: () => void;
  onCopyMarkdown: () => Promise<boolean> | boolean;
  onDownloadBackupJson: () => void;
  compact?: boolean;
}

export const ExportMenu: React.FC<ExportMenuProps> = ({
  label = 'Save As / Export',
  onPrintFull,
  onPrintWorksheet,
  onDownloadMarkdown,
  onCopyMarkdown,
  onDownloadBackupJson,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleCopy = async () => {
    const ok = await onCopyMarkdown();
    if (ok) {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 1100);
    }
  };

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-950/35 font-bold text-cyan-200 hover:bg-cyan-950/60 transition-colors cursor-pointer ${
          compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'
        }`}
      >
        <Download className="h-3.5 w-3.5" />
        <span>{label}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 z-30 w-64 rounded-xl border border-slate-700 bg-[#0F1626] p-1.5 shadow-2xl shadow-black/60 animate-fade-in">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onPrintFull();
            }}
            className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-slate-100 hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">PDF: Full Revision Sheet</div>
              <div className="text-[10px] text-slate-400">
                Q + Answers + Solutions + NTA Traps
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onPrintWorksheet();
            }}
            className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-slate-100 hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">PDF: Practice Worksheet</div>
              <div className="text-[10px] text-slate-400">
                Questions only + Answer Key at bottom
              </div>
            </div>
          </button>

          <div className="my-1 border-t border-slate-800" />

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onDownloadMarkdown();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <FileText className="h-4 w-4 text-violet-400 shrink-0" />
            <span>Download as Markdown (.md)</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <Copy className="h-4 w-4 text-violet-300 shrink-0" />
            )}
            <span>{copied ? 'Copied Markdown!' : 'Copy Markdown to Clipboard'}</span>
          </button>

          <div className="my-1 border-t border-slate-800" />

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onDownloadBackupJson();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-emerald-200 hover:bg-slate-800 cursor-pointer"
          >
            <Database className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Download Full Backup (.json)</span>
          </button>
        </div>
      )}
    </div>
  );
};
