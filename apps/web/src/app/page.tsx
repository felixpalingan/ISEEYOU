'use client';

import React, { useState, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Scale,
  FileDown,
  RotateCcw,
  Pin,
  Radar,
  FolderOpen,
  Table,
  Network,
  Terminal,
  X,
  Workflow,
} from 'lucide-react';
import {
  OmniSearchBar,
  ReconOperatingMode,
  AVAILABLE_OSINT_MODULES,
} from '@/components/OmniSearchBar';
import { StructuredDataView } from '@/components/StructuredDataView';
import { GraphCanvas, GraphLayoutMode } from '@/components/GraphCanvas';
import { AIAnalystCard } from '@/components/AIAnalystCard';
import { LegalTakedownModal } from '@/components/LegalTakedownModal';
import { ExportReportModal } from '@/components/ExportReportModal';
import { TargetDossierCard } from '@/components/TargetDossierCard';
import { LeadInspectorDrawer, InspectorDrawerTab } from '@/components/LeadInspectorDrawer';
import { CaseManagerModal } from '@/components/CaseManagerModal';
import { useScanStream, normalizeTargetForType } from '@/hooks/useScanStream';
import { useAIAnalyst } from '@/hooks/useAIAnalyst';
import { EntityNode, EntityType } from '@iseeyou/shared-types';

export default function WorkspacePage() {
  const [activeView, setActiveView] = useState<'caseboard' | 'table' | 'ai'>('caseboard');
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(true);
  const [isDossierCollapsed, setIsDossierCollapsed] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorDrawerTab>('dorks');
  const [isCaseModalOpen, setIsCaseModalOpen] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isActivityLogOpen, setIsActivityLogOpen] = useState(false);

  // Operating Mode & Modular Scan Toggles (Defaulting to Identity OSINT Lead-Chaining)
  const [manualMode, setManualMode] = useState<ReconOperatingMode | null>('identity');
  const [enabledModules, setEnabledModules] = useState<string[]>([
    'deep_profile_extractor',
    'connection_mapper',
    'email_correlator',
    'social_presence_scanner',
    'breach_credential_hunter',
    'subdomain_dns_resolver',
    'ip_threat_intel',
  ]);

  const [defaultLayoutMode] = useState<GraphLayoutMode>('radial');
  const [clusterThreshold] = useState<number>(4);

  // Real-time OSINT Caseboard Stream Hook
  const {
    target,
    targetType,
    riskScore,
    logs,
    nodes,
    edges,
    findings,
    dossier,
    savedCases,
    activeCaseName,
    caseNotes,
    autoChainEnabled,
    toggleAutoChain,
    isScanning,
    selectedFinding,
    selectedNode,
    pivotHistory,
    startScan,
    revertPivot,
    clearLogs,
    selectFinding,
    selectNode,
    addManualLead,
    updateNodeAnnotation,
    setCaseNotes,
    saveCase,
    loadCase,
    deleteCase,
    exportCaseJson,
  } = useScanStream();

  const activeMode: ReconOperatingMode = useMemo(() => {
    if (manualMode) return manualMode;
    if (targetType === 'username' || targetType === 'email' || targetType === 'associate') {
      return 'identity';
    }
    return 'web';
  }, [manualMode, targetType]);

  const handleToggleModule = (modId: string) => {
    setEnabledModules((prev) => {
      if (prev.includes(modId)) {
        if (prev.length <= 1) return prev;
        return prev.filter((id) => id !== modId);
      }
      return [...prev, modId];
    });
  };

  // Hybrid AI Detective Hook (with BYOK Token Support)
  const {
    report: aiReport,
    isAnalyzing: isAIAnalyzing,
    aiConfig,
    updateAiConfig,
    runAnalysis: runAIAnalysis,
  } = useAIAnalyst({
    target,
    targetType,
    nodes,
    edges,
    findings,
    riskScore,
    isScanning,
  });

  const openInspectorTab = (tab: InspectorDrawerTab) => {
    setInspectorTab(tab);
    setIsRightDrawerOpen(true);
    // Responsive Ergonomics: Auto-collapse left dossier on viewports < 1440px to preserve canvas workspace
    if (typeof window !== 'undefined' && window.innerWidth < 1440) {
      setIsDossierCollapsed(true);
    }
  };

  // Global Escape key listener: closes open drawers/logs effortlessly
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isActivityLogOpen) {
          setIsActivityLogOpen(false);
        } else if (isRightDrawerOpen) {
          setIsRightDrawerOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActivityLogOpen, isRightDrawerOpen]);

  const handleInspectNode = useCallback((node: EntityNode) => {
    selectNode(node);
    openInspectorTab('node');
  }, [selectNode]);

  const handleInspectFinding = useCallback((finding: any) => {
    selectFinding(finding);
    setIsRightDrawerOpen(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1440) {
      setIsDossierCollapsed(true);
    }
  }, [selectFinding]);

  const handleRunModuleOnNode = useCallback((node: EntityNode | null, moduleIds: string[]) => {
    const rawVal = node
      ? typeof node.metadata?.handle === 'string' && node.metadata.handle
        ? node.metadata.handle
        : node.value
      : target;
    const nodeType: EntityType = node ? node.type : targetType;
    const cleanVal = normalizeTargetForType(rawVal, nodeType);
    startScan(cleanVal, nodeType, true, moduleIds, node?.id);
  }, [target, targetType, startScan]);

  const handlePivotLead = useCallback((
    rawVal: string,
    type: EntityType,
    customModules?: string[],
    parentNodeId?: string
  ) => {
    const nextMode: ReconOperatingMode =
      type === 'domain' || type === 'subdomain' || type === 'ip' ? 'web' : 'identity';
    setManualMode(nextMode);

    const validModsForMode = AVAILABLE_OSINT_MODULES.filter((m) =>
      m.modes.includes(nextMode)
    ).map((m) => m.id);
    const chosenMods =
      customModules && customModules.length > 0
        ? customModules
        : enabledModules.filter((id) => validModsForMode.includes(id));

    startScan(
      rawVal,
      type,
      true,
      chosenMods.length > 0 ? chosenMods : validModsForMode,
      parentNodeId || selectedNode?.id || `root-${target}`
    );
  }, [enabledModules, selectedNode, target, startScan]);

  const latestLog = logs[logs.length - 1];

  return (
    <div className="flex flex-col h-screen w-screen bg-[#14100D] text-[#D6CEC2] font-sans antialiased overflow-hidden select-none">
      {/* 1. TOP INVESTIGATION COMMAND BAR (Matte Charcoal-Walnut Bezel) */}
      <header className="h-14 bg-[#161210]/96 backdrop-blur-md border-b border-[#342A21] flex items-center justify-between px-4 z-30">
        {/* Left Brand & Active Case Badge */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="ISEEYOU" className="w-6 h-6 opacity-90 flex-shrink-0" />
          <div className="whitespace-nowrap">
            <div className="font-semibold text-xs tracking-wider text-[#EAE2D6] font-mono flex items-center gap-1.5 whitespace-nowrap">
              <span>ISEEYOU 2.0</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#7C2D28]/28 border border-[#7C2D28]/55 text-[#DFABA6] font-semibold tracking-wider whitespace-nowrap">
                OSINT CASEBOARD
              </span>
            </div>
            <div className="text-[10px] font-mono text-[#9E9182] flex items-center gap-1.5 whitespace-nowrap">
              <span>Target:</span>
              <strong className="text-[#EAE2D6] font-medium max-w-[140px] truncate">{target}</strong>
              {pivotHistory.length > 0 && (
                <button
                  type="button"
                  onClick={revertPivot}
                  className="ml-1 px-1.5 py-0.2 rounded bg-[#221B16] hover:bg-[#2C231C] border border-[#3A2E24] text-[#D8C29D] text-[9px] flex items-center gap-0.5 transition-colors whitespace-nowrap"
                  title="Step back to previous lead in chain"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Back ({pivotHistory.length})</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Center Omni-Search with Identity / Web Mode & 7 Modular Extractor Toggles */}
        <OmniSearchBar
          onScan={(t, type, mods) => {
            setManualMode(type === 'username' || type === 'email' ? 'identity' : 'web');
            startScan(t, type, false, mods);
          }}
          isScanning={isScanning}
          initialValue={target}
          activeMode={activeMode}
          onModeChange={(m) => setManualMode(m)}
          enabledModules={enabledModules}
          onToggleModule={handleToggleModule}
        />

        {/* Right Tactical Actions Bar (Single-Line Matte Charcoal-Walnut & Brass Accents) */}
        <div className="flex items-center gap-1.5 font-mono text-[11px] flex-shrink-0 whitespace-nowrap">
          <button
            type="button"
            data-testid="btn-toggle-autochain"
            onClick={toggleAutoChain}
            className={`px-2 py-1.5 rounded-md border font-medium flex items-center gap-1.5 transition-all whitespace-nowrap flex-shrink-0 focus-visible:ring-1 focus-visible:ring-[#9A7F54] focus-visible:outline-none ${
              autoChainEnabled
                ? 'bg-[#8A724C]/20 border-[#9A7F54]/50 text-[#D8C29D]'
                : 'bg-[#1D1713] hover:bg-[#261E18] border-[#342A21] text-[#9E9182]'
            }`}
            title={
              autoChainEnabled
                ? 'Auto-Chain Depth-2 is ON: Verified high-entropy leads (commit emails, phone numbers, custom domains) are automatically pivoted.'
                : 'Auto-Chain is OFF: Lead pivoting is purely manual.'
            }
          >
            <Workflow className={`w-3.5 h-3.5 flex-shrink-0 ${autoChainEnabled ? 'text-[#C5B08B]' : 'text-[#8F8375]'}`} />
            <span className="hidden 2xl:inline">Auto-Chain {autoChainEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            data-testid="btn-open-pin-clue"
            onClick={() => openInspectorTab('pin')}
            className={`px-2 py-1.5 rounded-md border font-medium flex items-center gap-1.5 transition-all whitespace-nowrap flex-shrink-0 focus-visible:ring-1 focus-visible:ring-[#9A7F54] focus-visible:outline-none ${
              isRightDrawerOpen && inspectorTab === 'pin'
                ? 'bg-[#2A211A] border-[#9A7F54]/60 text-[#EAE2D6]'
                : 'bg-[#1D1713] hover:bg-[#261E18] border-[#342A21] text-[#D6CEC2]'
            }`}
            title="Pin a manually discovered clue onto the Caseboard"
          >
            <Pin className="w-3.5 h-3.5 text-[#C5B08B] flex-shrink-0" />
            <span className="hidden xl:inline">Pin</span>
          </button>

          <button
            type="button"
            data-testid="btn-open-dork-matrix"
            onClick={() => openInspectorTab('dorks')}
            className={`px-2 py-1.5 rounded-md border font-medium flex items-center gap-1.5 transition-all whitespace-nowrap flex-shrink-0 focus-visible:ring-1 focus-visible:ring-[#9A7F54] focus-visible:outline-none ${
              isRightDrawerOpen && inspectorTab === 'dorks'
                ? 'bg-[#2A211A] border-[#9A7F54]/60 text-[#EAE2D6]'
                : 'bg-[#1D1713] hover:bg-[#261E18] border-[#342A21] text-[#D6CEC2]'
            }`}
            title="Open Tactical Google Dork Matrix (Private IG/TikTok/X Comment Bypass)"
          >
            <Radar className="w-3.5 h-3.5 text-[#C5B08B] flex-shrink-0" />
            <span className="hidden lg:inline">Dorks</span>
          </button>

          <button
            type="button"
            data-testid="btn-activity-ai"
            onClick={() => {
              openInspectorTab('ai');
              if (!aiReport && !isAIAnalyzing) {
                runAIAnalysis();
              }
            }}
            className={`px-2 py-1.5 rounded-md border font-medium flex items-center gap-1.5 transition-all whitespace-nowrap flex-shrink-0 focus-visible:ring-1 focus-visible:ring-[#9A7F54] focus-visible:outline-none ${
              isRightDrawerOpen && inspectorTab === 'ai'
                ? 'bg-[#2A211A] border-[#9A7F54]/60 text-[#EAE2D6]'
                : 'bg-[#1D1713] hover:bg-[#261E18] border-[#342A21] text-[#D6CEC2]'
            }`}
            title="Open AI OSINT Detective & BYOK Token Settings"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#8FB095] flex-shrink-0" />
            <span className="hidden lg:inline">AI</span>
          </button>

          <button
            type="button"
            data-testid="btn-open-case-manager"
            onClick={() => setIsCaseModalOpen(true)}
            className="px-2 py-1.5 rounded-md bg-[#1D1713] hover:bg-[#261E18] border border-[#342A21] text-[#D6CEC2] font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap flex-shrink-0 focus-visible:ring-1 focus-visible:ring-[#9A7F54] focus-visible:outline-none"
            title="Save, Load, or Export Investigation (.case.json)"
          >
            <FolderOpen className="w-3.5 h-3.5 text-[#C5B08B] flex-shrink-0" />
            <span className="hidden xl:inline">Cases</span>
          </button>

          {/* View Switcher: Caseboard Graph vs Structured Table */}
          <div className="flex items-center bg-[#100D0B] border border-[#342A21] rounded-md p-0.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('caseboard')}
              className={`px-2 py-1 rounded flex items-center gap-1 transition-all whitespace-nowrap focus-visible:ring-1 focus-visible:ring-[#9A7F54] focus-visible:outline-none ${
                activeView === 'caseboard'
                  ? 'bg-[#282019] text-[#EAE2D6] font-semibold border border-[#4A3B2E]'
                  : 'text-[#9E9182] hover:text-[#EAE2D6] border border-transparent'
              }`}
              title="Interactive Infinite OSINT Caseboard"
            >
              <Network className="w-3.5 h-3.5 text-[#C5B08B]" />
              <span className="hidden 2xl:inline">Board</span>
            </button>
            <button
              type="button"
              data-testid="btn-activity-table"
              onClick={() => setActiveView('table')}
              className={`px-2 py-1 rounded flex items-center gap-1 transition-all whitespace-nowrap focus-visible:ring-1 focus-visible:ring-[#9A7F54] focus-visible:outline-none ${
                activeView === 'table'
                  ? 'bg-[#282019] text-[#EAE2D6] font-semibold border border-[#4A3B2E]'
                  : 'text-[#9E9182] hover:text-[#EAE2D6] border border-transparent'
              }`}
              title="Structured Evidence Table & Matrix"
            >
              <Table className="w-3.5 h-3.5 text-[#C5B08B]" />
              <span className="hidden 2xl:inline">Table</span>
            </button>
          </div>

          <button
            type="button"
            data-testid="btn-activity-export-pdf"
            onClick={() => setIsExportModalOpen(true)}
            className="px-2 py-1.5 rounded-md bg-[#1D1713] hover:bg-[#261E18] border border-[#342A21] text-[#D6CEC2] font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap flex-shrink-0 focus-visible:ring-1 focus-visible:ring-[#9A7F54] focus-visible:outline-none"
            title="Export Target Dossier Report (PDF / JSON / Markdown)"
          >
            <FileDown className="w-3.5 h-3.5 text-[#C5B08B] flex-shrink-0" />
            <span className="hidden xl:inline">Export</span>
          </button>

          <button
            type="button"
            data-testid="btn-activity-legal"
            onClick={() => setIsLegalModalOpen(true)}
            className="p-1.5 rounded-md bg-[#1D1713] hover:bg-[#261E18] border border-[#342A21] text-[#9E9182] hover:text-[#EAE2D6] transition-colors flex-shrink-0 focus-visible:ring-1 focus-visible:ring-[#9A7F54] focus-visible:outline-none"
            title="Privacy & Legal Takedown Generator (UU PDP & GDPR)"
          >
            <Scale className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. FULL-SCREEN INVESTIGATION WORKSPACE */}
      <main className="flex-1 relative overflow-hidden flex">
        <div
          className={
            activeView === 'caseboard' ? 'flex-1 w-full h-full relative' : 'hidden'
          }
        >
          {/* Full-Viewport Infinite React Flow Caseboard */}
          <GraphCanvas
            nodes={nodes}
            edges={edges}
            findings={findings}
            target={target}
            targetType={targetType}
            isScanning={isScanning}
            subjectAvatar={dossier.avatars[0] || null}
            selectedFindingId={selectedFinding?.id}
            selectedNodeId={selectedNode?.id}
            clusterThreshold={clusterThreshold}
            defaultLayoutMode={defaultLayoutMode}
            onSelectNode={handleInspectNode}
            onSelectFinding={handleInspectFinding}
            onPivot={(pivotTarget, pivotType, customMods, parentId) =>
              handlePivotLead(pivotTarget, pivotType, customMods, parentId)
            }
          />

          {/* Floating Left Panel: Live Target Dossier, Reverse Image Search & Chronological Timeline */}
          <div className="absolute top-3 left-3 z-20">
            <TargetDossierCard
              dossier={dossier}
              targetType={targetType}
              riskScore={riskScore}
              isScanning={isScanning}
              onPivotLead={(val, type, mods) => handlePivotLead(val, type, mods)}
              onOpenDorkMatrix={() => openInspectorTab('dorks')}
              isCollapsedControlled={isDossierCollapsed}
              onToggleCollapse={() => setIsDossierCollapsed((prev) => !prev)}
            />
          </div>

          {/* Floating Right Panel: Slide-Over Lead Inspector, Tactical Dork Matrix & AI Detective */}
          <div className="absolute top-3 right-3 z-20">
            <LeadInspectorDrawer
              isOpen={isRightDrawerOpen}
              activeTab={inspectorTab}
              onTabChange={(t) => setInspectorTab(t)}
              onClose={() => setIsRightDrawerOpen(false)}
              selectedNode={selectedNode}
              target={target}
              targetType={targetType}
              dossier={dossier}
              isScanning={isScanning}
              onRunModuleOnNode={handleRunModuleOnNode}
              onPivotLead={handlePivotLead}
              onUpdateNodeAnnotation={updateNodeAnnotation}
              onAddManualLead={addManualLead}
              aiReport={aiReport}
              isAIAnalyzing={isAIAnalyzing}
              aiConfig={aiConfig}
              onUpdateAiConfig={updateAiConfig}
              onRunAIAnalysis={runAIAnalysis}
            />
          </div>

          {/* Subtle Floating Activity Log Pill (Bottom-Left above Zoom Controls) */}
          <div className="absolute bottom-3 left-14 z-20 max-w-md">
            {isActivityLogOpen ? (
              <div className="w-[420px] max-h-56 bg-[#1A1512]/96 backdrop-blur-md border border-[#362B22] rounded-lg shadow-2xl overflow-hidden flex flex-col font-mono text-[11px]">
                <div className="px-3 py-1.5 bg-[#15110E] border-b border-[#342A21] flex items-center justify-between">
                  <span className="font-semibold text-[#EAE2D6] flex items-center gap-1.5 tabular-nums">
                    <Terminal className="w-3.5 h-3.5 text-[#C5B08B]" />
                    Live OSINT Stream ({logs.length})
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={clearLogs}
                      className="text-[10px] text-[#9E9182] hover:text-[#EAE2D6]"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsActivityLogOpen(false)}
                      className="text-[#9E9182] hover:text-[#EAE2D6]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-2.5 space-y-1 select-text">
                  {logs.slice(-25).map((l) => (
                    <div key={l.id} className="leading-snug">
                      <span className="text-[#8F8375] tabular-nums">[{l.timestamp}]</span>{' '}
                      <span className="text-[#C5B08B] font-medium">[{l.module}]</span>{' '}
                      <span
                        className={
                          l.level === 'error'
                            ? 'text-[#D69A94]'
                            : l.level === 'warn'
                            ? 'text-[#D8C29D]'
                            : l.level === 'success'
                            ? 'text-[#9AB8A0]'
                            : 'text-[#D6CEC2]'
                        }
                      >
                        {l.message}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsActivityLogOpen(true)}
                className="px-3 py-1.5 rounded-full bg-[#161210]/94 backdrop-blur-sm border border-[#362B22] hover:border-[#8A724C] text-[11px] font-mono text-[#D6CEC2] flex items-center gap-2 shadow-lg max-w-sm truncate transition-colors"
                title="Click to expand live OSINT telemetry log"
              >
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    isScanning ? 'bg-[#B09366] animate-ping' : 'bg-[#6E8F75]'
                  }`}
                />
                <span className="truncate">
                  {latestLog ? latestLog.message : 'Ready for investigation'}
                </span>
              </button>
            )}
          </div>
        </div>

        {activeView === 'table' && (
          <div className="flex-1 overflow-auto p-6 bg-[#14100D]">
            <StructuredDataView
              nodes={nodes}
              edges={edges}
              findings={findings}
              target={target}
              targetType={targetType}
              riskScore={riskScore}
              riskLevel={
                riskScore >= 70
                  ? 'CRITICAL'
                  : riskScore >= 40
                  ? 'HIGH'
                  : riskScore >= 15
                  ? 'MEDIUM'
                  : 'LOW'
              }
              isScanning={isScanning}
              selectedFindingId={selectedFinding?.id}
              onSelectNode={(n) => {
                handleInspectNode(n);
                setActiveView('caseboard');
              }}
              onSelectFinding={(f) => {
                handleInspectFinding(f);
              }}
              onPivot={(t, type) => {
                handlePivotLead(t, type);
                setActiveView('caseboard');
              }}
              onExportPDF={() => setIsExportModalOpen(true)}
            />
          </div>
        )}

        {activeView === 'ai' && (
          <div className="flex-1 overflow-auto p-6 bg-[#14100D]">
            <AIAnalystCard
              report={aiReport}
              isAnalyzing={isAIAnalyzing}
              onRefresh={() => runAIAnalysis()}
              target={target}
            />
          </div>
        )}
      </main>

      {/* 3. MODALS: CASE MANAGER, PDF DOSSIER EXPORT, LEGAL TAKEDOWN */}
      <CaseManagerModal
        isOpen={isCaseModalOpen}
        onClose={() => setIsCaseModalOpen(false)}
        activeCaseName={activeCaseName}
        caseNotes={caseNotes}
        onCaseNotesChange={setCaseNotes}
        savedCases={savedCases}
        onSaveCase={saveCase}
        onLoadCase={loadCase}
        onDeleteCase={deleteCase}
        onExportCaseJson={exportCaseJson}
      />

      <LegalTakedownModal
        isOpen={isLegalModalOpen}
        onClose={() => setIsLegalModalOpen(false)}
        target={target}
        findings={findings}
        nodes={nodes}
      />

      <ExportReportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        target={target}
        targetType={targetType}
        riskScore={riskScore}
        nodes={nodes}
        findings={findings}
        aiReport={aiReport}
      />
    </div>
  );
}
