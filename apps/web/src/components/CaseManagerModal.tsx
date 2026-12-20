'use client';

import React, { useState, useRef } from 'react';
import {
  X,
  FolderOpen,
  Save,
  Download,
  Upload,
  Trash2,
  FileJson,
  Check,
} from 'lucide-react';
import { CaseFile } from '@iseeyou/shared-types';

interface CaseManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeCaseName: string;
  caseNotes: string;
  onCaseNotesChange: (notes: string) => void;
  savedCases: CaseFile[];
  onSaveCase: (name?: string) => void;
  onLoadCase: (caseFile: CaseFile) => void;
  onDeleteCase: (id: string) => void;
  onExportCaseJson: () => void;
}

export function CaseManagerModal({
  isOpen,
  onClose,
  activeCaseName,
  caseNotes,
  onCaseNotesChange,
  savedCases,
  onSaveCase,
  onLoadCase,
  onDeleteCase,
  onExportCaseJson,
}: CaseManagerModalProps) {
  const [nameInput, setNameInput] = useState(activeCaseName);
  const [savedToast, setSavedToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCase(nameInput.trim() || activeCaseName);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && parsed.seedInput && Array.isArray(parsed.nodes)) {
          onLoadCase(parsed as CaseFile);
          onClose();
        }
      } catch (err) {
        console.error('Failed to import .case.json:', err);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      data-testid="case-manager-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-lg bg-[#1A1512] border border-[#362B22] rounded-2xl shadow-2xl overflow-hidden text-xs text-[#DFD6C7]">
        {/* Header */}
        <div className="px-4 py-3 bg-[#211A15] border-b border-[#342A21] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-[#C5B08B]" />
            <span className="font-mono font-semibold text-sm text-[#EAE2D6]">
              OSINT Case Session Manager (.case.json)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md hover:bg-[#261E18] text-[#9E9182] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Save Current Investigation */}
          <form
            onSubmit={handleSave}
            className="p-3.5 rounded-xl bg-[#211A15] border border-[#342A21] space-y-2.5"
          >
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#C5B08B] font-semibold">
              Current Active Investigation
            </div>
            <div>
              <label className="block text-[10px] font-mono text-[#9E9182] mb-1">
                Case Name:
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={activeCaseName}
                className="w-full px-2.5 py-1.5 rounded-md bg-[#100D0B] border border-[#3C3026] text-xs font-mono text-[#EAE2D6] outline-none focus:border-[#9A7F54]/50"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9E9182] mb-1">
                Global Case Summary / Hypothesis Notes:
              </label>
              <textarea
                rows={2}
                value={caseNotes}
                onChange={(e) => onCaseNotesChange(e.target.value)}
                placeholder="Overall investigation objectives, target background, or timeline notes..."
                className="w-full px-2.5 py-1.5 rounded-md bg-[#100D0B] border border-[#3C3026] text-xs font-mono text-[#DFD6C7] outline-none focus:border-[#9A7F54]/50"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 py-2 px-3 rounded-lg bg-[#C2AD88] hover:bg-[#D1BE9B] text-[#181411] font-mono text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                {savedToast ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved to Browser!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Snapshot</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onExportCaseJson}
                className="py-2 px-3 rounded-lg bg-[#261E18] hover:bg-[#2E251D] border border-[#3C3026] text-[#DFD6C7] font-mono text-xs font-medium flex items-center gap-1.5 transition-colors"
                title="Download portable .case.json file"
              >
                <Download className="w-3.5 h-3.5 text-[#9AB8A0]" />
                <span>Export .case.json</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="py-2 px-3 rounded-lg bg-[#261E18] hover:bg-[#2E251D] border border-[#3C3026] text-[#DFD6C7] font-mono text-xs font-medium flex items-center gap-1.5 transition-colors"
                title="Import a saved .case.json file"
              >
                <Upload className="w-3.5 h-3.5 text-[#C5B08B]" />
                <span>Import</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </form>

          {/* Saved Cases List */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#9E9182] font-semibold tabular-nums">
              Saved Browser Case Snapshots ({savedCases.length})
            </div>
            {savedCases.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#211A15]/60 border border-[#2F251D] text-center text-[#9E9182]">
                No saved cases yet. Click <strong className="text-[#DFD6C7]">Save Snapshot</strong> above to store your active
                board.
              </div>
            ) : (
              <div className="space-y-1.5">
                {savedCases.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#211A15] border border-[#342A21] hover:border-[#3C3026] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[#EAE2D6] flex items-center gap-1.5">
                        <FileJson className="w-3.5 h-3.5 text-[#C5B08B] flex-shrink-0" />
                        <span className="truncate">{c.name}</span>
                      </div>
                      <div className="text-[10px] font-mono text-[#9E9182] mt-0.5 tabular-nums">
                        Target: <strong className="text-[#DFD6C7]">{c.seedInput}</strong> •{' '}
                        {(c.nodes || []).length} nodes • {new Date(c.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadCase(c);
                          onClose();
                        }}
                        className="px-2.5 py-1 rounded-md bg-[#8A724C]/22 hover:bg-[#8A724C]/35 border border-[#9A7F54]/50 text-[#EAE2D6] font-mono text-[10px] font-medium transition-colors"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCase(c.id)}
                        className="p-1 rounded-md hover:bg-[#7F2522]/22 text-[#8F8375] hover:text-[#D69A94] transition-colors"
                        title="Delete snapshot"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
