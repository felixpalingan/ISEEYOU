'use client';

import React, { useMemo, useCallback, useEffect, useState, useRef } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Panel,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  Node,
  Edge,
  EdgeProps,
  Position,
  Handle,
  NodeProps,
  NodeChange,
} from '@xyflow/react';
import {
  EntityNode as SharedEntityNode,
  EntityEdge as SharedEntityEdge,
  VulnerabilityFinding,
  EntityType,
  SeverityLevel,
} from '@iseeyou/shared-types';
import { GraphContextMenu, ContextMenuTarget } from '@/components/GraphContextMenu';
import { getNodeProvenance } from '@/lib/provenance';
import { normalizeTargetForType } from '@/hooks/useScanStream';
import {
  Globe,
  Server,
  Layers,
  Key,
  User,
  AlertCircle,
  Radio,
  Maximize2,
  FolderTree,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  GitBranch,
  Compass,
  Eye,
  Users,
  Building2,
  MapPin,
  Mail,
  Phone,
  Archive,
  FileText,
  StickyNote,
} from 'lucide-react';

export type GraphLayoutMode = 'tree' | 'radial';

interface GraphCanvasProps {
  nodes: SharedEntityNode[];
  edges: SharedEntityEdge[];
  findings?: VulnerabilityFinding[];
  target: string;
  targetType: EntityType;
  isScanning: boolean;
  subjectAvatar?: string | null;
  selectedFindingId?: string;
  selectedNodeId?: string;
  clusterThreshold?: number;
  defaultLayoutMode?: GraphLayoutMode;
  onSelectNode?: (node: SharedEntityNode) => void;
  onSelectFinding?: (finding: VulnerabilityFinding) => void;
  onPivot?: (
    target: string,
    type: EntityType,
    customModules?: string[],
    parentNodeId?: string
  ) => void;
}

/**
 * Deterministic organic micro-tilt from node id (zero Math.random()).
 */
function getDeterministicTilt(id: string): number {
  const angles = [-2.1, -1.5, -0.9, 0.9, 1.5, 2.1];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return angles[Math.abs(hash) % angles.length];
}

// -------------------------------------------------------------
// 1. CUSTOM TAUT OXBLOOD YARN EDGE
// -------------------------------------------------------------

function YarnEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  label,
  data,
}: EdgeProps) {
  const midX = (sourceX + targetX) / 2;
  const midY = (sourceY + targetY) / 2;
  const sag = 10;
  const path = `M ${sourceX} ${sourceY} Q ${midX} ${midY + sag} ${targetX} ${targetY}`;
  const shadowPath = `M ${sourceX} ${sourceY + 4.5} Q ${midX} ${midY + sag + 4.5} ${targetX} ${targetY + 4.5}`;

  const kind = (data?.yarnKind as string) || 'primary';
  const stroke =
    kind === 'critical'
      ? '#942F2A'
      : kind === 'cluster'
      ? '#8C7A65'
      : '#7F2522';
  const strokeDasharray = kind === 'cluster' ? '5 4' : undefined;
  const strokeWidth = kind === 'critical' ? 2.4 : kind === 'cluster' ? 1.8 : 2.2;

  const labelText = label ? String(label).toUpperCase() : '';
  const tagWidth = Math.max(44, labelText.length * 6.4 + 14);

  return (
    <g id={`yarn-${id}`}>
      {/* Soft cast shadow on corkboard */}
      <path
        d={shadowPath}
        fill="none"
        stroke="rgba(12, 8, 5, 0.48)"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeDasharray={strokeDasharray}
      />
      {/* Taut dried-oxblood wool thread */}
      <path
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={strokeDasharray}
      />
      {labelText && (
        <g transform={`translate(${midX}, ${midY + sag / 2})`}>
          <rect
            x={-tagWidth / 2}
            y={-9.5}
            width={tagWidth}
            height={18}
            rx={2.5}
            fill="#171310"
            stroke="#3A2E24"
            strokeWidth={1}
          />
          <text
            x={0}
            y={3.2}
            textAnchor="middle"
            fill="#DDD3C4"
            fontSize="9.5"
            fontFamily="'JetBrains Mono', Consolas, monospace"
            fontWeight="600"
            letterSpacing="0.06em"
          >
            {labelText}
          </text>
        </g>
      )}
    </g>
  );
}

const edgeTypes = {
  yarn: YarnEdge,
};

// -------------------------------------------------------------
// 2. PHYSICAL MULTI-ARTIFACT NODE COMPONENTS
//    (Subject Polaroid + Vintage Map, Social Polaroid,
//     Manila Ruled Index Card, Ochre Sticky Note,
//     Stacked Manila Folder, Forensic Exposure Clipping)
// -------------------------------------------------------------

function MonochromeSilhouette() {
  return (
    <svg
      viewBox="0 0 120 100"
      className="w-20 h-20 text-[#5C5349] opacity-85"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="60" cy="34" r="19" />
      <path d="M22 96 C24 68, 40 56, 60 56 C80 56, 96 68, 98 96 Z" />
    </svg>
  );
}

/**
 * Root Node: Centered Subject Polaroid anchored over a tilted Vintage Monochrome Map Sheet
 */
function RootSeedNode({ data }: NodeProps) {
  const isScanning = Boolean(data.isScanning);
  const target = String(data.value || data.label || 'Target');
  const targetType = String(data.type || 'USERNAME').toUpperCase();
  const avatarUrl =
    typeof data.avatarUrl === 'string' && data.avatarUrl.startsWith('http')
      ? data.avatarUrl
      : null;

  return (
    <div className="relative select-none cursor-pointer group">
      {/* Tucked Vintage Monochrome Cartographic Map Sheet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[68px] -top-[30px] w-[360px] h-[240px] bg-[#D4C7B2] border border-[#AC9C84] rounded-[2px] shadow-[0_12px_28px_rgba(0,0,0,0.52)] opacity-85 -z-10 overflow-hidden"
        style={{ transform: 'rotate(2.5deg)' }}
      >
        <svg viewBox="0 0 360 240" className="w-full h-full text-[#736450]" fill="none">
          {/* Map frame border */}
          <rect x="10" y="10" width="340" height="220" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
          {/* Longitude / Latitude grid */}
          {[60, 120, 180, 240, 300].map((x) => (
            <line key={`v-${x}`} x1={x} y1={10} x2={x} y2={230} stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.7" />
          ))}
          {[55, 100, 145, 190].map((y) => (
            <line key={`h-${y}`} x1={10} y1={y} x2={350} y2={y} stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.7" />
          ))}
          {/* Subtle arterial roads / contours */}
          <path d="M18 165 Q 85 110, 165 140 T 340 82" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.6" />
          <path d="M40 30 Q 130 92, 225 65 T 335 170" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.1" />
          <path d="M12 108 L 118 128 L 198 205 L 348 188" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="4 3" />
          <path d="M245 14 L 222 102 L 265 182 L 242 228" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
          {/* Subtle contour ellipses */}
          <ellipse cx="95" cy="70" rx="42" ry="26" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.8" />
          <ellipse cx="290" cy="148" rx="48" ry="30" stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.8" />
          <circle cx="180" cy="118" r="3" fill="#7F2522" fillOpacity="0.55" />
          <text x="18" y="26" fill="currentColor" fillOpacity="0.45" fontSize="8" fontFamily="monospace">
            SECTOR 04-N • 106.8°E
          </text>
          <text x="242" y="222" fill="currentColor" fillOpacity="0.45" fontSize="8" fontFamily="monospace">
            ARCHIVE MAP REF
          </text>
        </svg>
      </div>

      {/* Foreground Subject Polaroid */}
      <div className="relative w-[225px] bg-[#EAE2D3] text-[#1F1C19] border border-[#C8BCA6] p-2.5 pb-3.5 rounded-[3px] shadow-[0_16px_32px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-[1.015]">
        <div className="noir-pushpin pin-oxblood" />
        <Handle type="target" position={Position.Top} className="!opacity-0 !top-0" />
        <Handle type="source" position={Position.Top} id="pin-top" className="!opacity-0 !top-0" />

        {/* Documentary Photo Well */}
        <div className="relative w-full h-[112px] bg-gradient-to-b from-[#2C2825] to-[#171513] border border-black/25 rounded-[2px] flex items-center justify-center overflow-hidden mb-2.5">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={target}
              className="w-full h-full object-cover grayscale contrast-110 sepia-[0.15]"
            />
          ) : (
            <MonochromeSilhouette />
          )}
          <div className="absolute top-1.5 right-1.5 flex items-center gap-1 bg-[#161210]/80 px-1.5 py-0.5 rounded-[2px] border border-[#42352A]">
            <Radio
              className={`w-3 h-3 text-[#C5B08B] ${isScanning ? 'animate-pulse' : ''}`}
            />
            <span className="text-[8px] font-mono tracking-wider text-[#E6DDD0]">
              {isScanning ? 'LIVE' : 'PIN'}
            </span>
          </div>
        </div>

        {/* Polaroid Chin Typography */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div
              className="font-mono text-xs font-bold text-[#1F1C19] truncate"
              title={target}
            >
              TARGET: {target}
            </div>
            <div className="text-[9.5px] font-mono uppercase tracking-wider text-[#574F46] mt-0.5">
              {targetType} • {isScanning ? 'Tracing...' : 'Primary Subject'}
            </div>
          </div>
          <span className="noir-rubber-stamp text-[9px] text-[#7F2522] flex-shrink-0 mt-0.5">
            SEED
          </span>
        </div>

        <Handle type="source" position={Position.Bottom} className="!opacity-0 !bottom-0" />
        <Handle type="source" position={Position.Left} className="!opacity-0 !left-0" />
        <Handle type="source" position={Position.Right} className="!opacity-0 !right-0" />
      </div>
    </div>
  );
}

/**
 * Multi-Artifact Entity Node:
 * - Polaroid Photo Print: username, associate, archive, or nodes with avatar/platform
 * - Aged Ochre Sticky Note: document or manual note clue
 * - Manila Ruled Index Card: email, phone, breach, secret, domain, subdomain, ip, port, org, location
 */
function CustomEntityNode({ data, id }: NodeProps) {
  const node = data.node as SharedEntityNode | undefined;
  const value = String(data.value || data.label || '');
  const displayLabel = String(data.label || data.value || '');
  const type = (data.type as EntityType) || 'domain';
  const severity = (data.severity as SeverityLevel) || 'info';
  const isSelected = Boolean(data.isSelected);
  const onPivot = data.onPivot as
    | ((target: string, type: EntityType, customModules?: string[], parentNodeId?: string) => void)
    | undefined;
  const onInspect = data.onInspect as ((node: SharedEntityNode) => void) | undefined;

  const [copied, setCopied] = useState(false);

  const profileUrl =
    typeof node?.metadata?.profile_url === 'string'
      ? node.metadata.profile_url
      : /^https?:\/\//i.test(value)
      ? value
      : null;

  const avatarUrl =
    typeof node?.metadata?.avatar_url === 'string' && node.metadata.avatar_url.startsWith('http')
      ? node.metadata.avatar_url
      : null;

  const isPivotable =
    type === 'domain' ||
    type === 'subdomain' ||
    type === 'ip' ||
    type === 'username' ||
    type === 'associate' ||
    type === 'email' ||
    type === 'phone';

  const pivotValue =
    typeof node?.metadata?.handle === 'string' && node.metadata.handle
      ? node.metadata.handle
      : normalizeTargetForType(value, type);

  const tilt = getDeterministicTilt(id);
  const isFalsePositive = node?.confidence === 'false_positive';

  const isStickyVariant =
    type === 'document' ||
    (node?.metadata?.manual === true && Boolean(node?.investigatorNotes));
  const isPolaroidVariant =
    !isStickyVariant &&
    (type === 'username' ||
      type === 'associate' ||
      type === 'archive' ||
      Boolean(avatarUrl) ||
      Boolean(node?.metadata?.platform));

  const getTypeIcon = (cls = 'w-3.5 h-3.5') => {
    switch (type) {
      case 'subdomain':
      case 'domain':
        return <Globe className={cls} />;
      case 'ip':
        return <Server className={cls} />;
      case 'port':
        return <Layers className={cls} />;
      case 'breach':
      case 'secret':
        return <Key className={cls} />;
      case 'email':
        return <Mail className={cls} />;
      case 'phone':
        return <Phone className={cls} />;
      case 'archive':
        return <Archive className={cls} />;
      case 'document':
        return <FileText className={cls} />;
      case 'associate':
        return <Users className={cls} />;
      case 'organization':
        return <Building2 className={cls} />;
      case 'location':
        return <MapPin className={cls} />;
      case 'username':
      default:
        return <User className={cls} />;
    }
  };

  const getManilaHeader = () => {
    switch (type) {
      case 'email':
        return 'COMMIT EMAIL:';
      case 'phone':
        return 'PHONE INTEL:';
      case 'breach':
      case 'secret':
        return 'BREACH RECORD:';
      case 'domain':
      case 'subdomain':
        return 'HOST / DNS:';
      case 'ip':
        return 'ORIGIN IP:';
      case 'port':
        return 'EXPOSED PORT:';
      case 'organization':
        return 'AFFILIATION:';
      case 'location':
        return 'GEO / LOC:';
      default:
        return `${type.toUpperCase()}:`;
    }
  };

  const getStamp = (): { text: string; colorClass: string } | null => {
    if (node?.confidence === 'verified') {
      return { text: 'VERIFIED', colorClass: 'text-[#395440]' };
    }
    if (node?.confidence === 'suspected') {
      return { text: 'SUSPECT', colorClass: 'text-[#7C5C2B]' };
    }
    if (isFalsePositive) {
      return { text: 'DISMISSED', colorClass: 'text-[#574F46]' };
    }
    if (
      type === 'breach' ||
      type === 'secret' ||
      severity === 'critical' ||
      severity === 'high'
    ) {
      return { text: 'EXPOSED', colorClass: 'text-[#7F2522]' };
    }
    if (type === 'phone') {
      return { text: 'VERIFIED', colorClass: 'text-[#395440]' };
    }
    if (severity === 'medium') {
      return { text: 'REVIEW', colorClass: 'text-[#7C5C2B]' };
    }
    return null;
  };

  const getPinClass = () => {
    if (isStickyVariant) return 'pin-iron';
    if (isPolaroidVariant) {
      if (node?.confidence === 'verified') return 'pin-olive';
      if (severity === 'critical') return 'pin-oxblood';
      return 'pin-brass';
    }
    // Manila index card
    if (type === 'email' || type === 'breach' || type === 'secret' || severity === 'critical') {
      return 'pin-oxblood';
    }
    if (type === 'phone' || node?.confidence === 'verified') return 'pin-olive';
    return 'pin-slate';
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handlePivot = (e: React.MouseEvent, customModules?: string[]) => {
    e.stopPropagation();
    if (onPivot && isPivotable) {
      const nextType: EntityType = type === 'associate' ? 'username' : type;
      onPivot(pivotValue, nextType, customModules, node?.id);
    }
  };

  const handleInspect = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node && onInspect) {
      onInspect(node);
    }
  };

  const stamp = getStamp();
  const prov = getNodeProvenance({ type, value, metadata: node?.metadata });

  const surfaceClass = isStickyVariant
    ? 'w-[215px] noir-sticky-slip p-2.5 rounded-[2px]'
    : isPolaroidVariant
    ? 'w-[232px] bg-[#EBE3D4] text-[#1F1C19] border border-[#CFC3AE] p-2.5 pb-3 rounded-[3px] shadow-[0_12px_24px_rgba(0,0,0,0.55)]'
    : 'w-[240px] bg-[#E3D6BE] manila-ruled-card text-[#1F1C19] border border-[#C2B193] p-2.5 rounded-[2px] shadow-[0_12px_24px_rgba(0,0,0,0.55)]';

  const metadataSummary = (() => {
    if (!node?.metadata) return null;
    if (type === 'ip') {
      return `${String(node.metadata.city || '')} ${String(node.metadata.country || '')} • ${String(
        node.metadata.isp || node.metadata.asn || 'Resolved'
      )}`.trim();
    }
    if (type === 'subdomain') {
      return `Records: ${
        Array.isArray(node.metadata.a_records) && node.metadata.a_records.length > 0
          ? node.metadata.a_records.slice(0, 2).join(', ')
          : String(node.metadata.source || 'CT Log')
      }`;
    }
    if (type === 'port') return `Service: ${String(node.metadata.service || 'TCP')}`;
    if (type === 'username') {
      return typeof node.metadata.bio === 'string' && node.metadata.bio
        ? node.metadata.bio
        : value;
    }
    if (type === 'associate') return String(node.metadata.relationship || 'Mutual Connection');
    if (type === 'email') return String(node.metadata.source || 'Extracted Email Lead');
    if (type === 'phone') {
      return String(node.metadata.carrier || node.metadata.region || 'Carrier Intel');
    }
    if (type === 'archive') {
      return String(node.metadata.timestamp || node.metadata.snapshot_date || 'Wayback Snapshot');
    }
    if (type === 'breach' || type === 'secret') {
      return String(
        node.metadata.maskedPassword ||
          node.metadata.record_type ||
          node.metadata.source ||
          'Security Audit'
      );
    }
    return null;
  })();

  return (
    <div
      style={{ transform: isSelected ? 'rotate(0deg) scale(1.02)' : `rotate(${tilt}deg)` }}
      className={`relative select-none cursor-pointer group transition-all duration-200 hover:!rotate-0 ${surfaceClass} ${
        isSelected ? 'ring-2 ring-[#8F3530] shadow-[0_18px_36px_rgba(0,0,0,0.72)]' : ''
      } ${isFalsePositive ? 'opacity-45 grayscale line-through' : ''}`}
    >
      <div className={`noir-pushpin ${getPinClass()}`} />
      <Handle type="target" position={Position.Top} className="!opacity-0 !top-0" />
      <Handle type="target" position={Position.Left} className="!opacity-0 !left-0" />

      {/* VARIANT A: POLAROID PHOTO PRINT */}
      {isPolaroidVariant && (
        <>
          <div className="relative h-[64px] bg-[#24211E] text-[#E6DDD0] border border-black/20 rounded-[2px] mb-2 overflow-hidden flex items-center justify-between px-2.5">
            <div className="flex items-center gap-2 min-w-0">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={displayLabel}
                  className="w-10 h-10 max-w-[40px] max-h-[40px] rounded-[2px] object-cover grayscale contrast-110 sepia-[0.15] border border-white/15 flex-shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-[2px] bg-[#332E29] border border-white/10 flex items-center justify-center text-[#DED5C7] flex-shrink-0">
                  {getTypeIcon('w-4 h-4')}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-[9px] font-mono uppercase tracking-wider text-[#B8AB9A] truncate">
                  {type === 'username' && node?.metadata?.platform
                    ? String(node.metadata.platform)
                    : type}
                </div>
                <div className="text-[11px] font-mono font-semibold text-[#EAE2D3] truncate">
                  {typeof node?.metadata?.handle === 'string' && node.metadata.handle
                    ? `@${node.metadata.handle.replace(/^@/, '')}`
                    : displayLabel}
                </div>
              </div>
            </div>
            {stamp && (
              <span
                className={`noir-rubber-stamp text-[8px] px-1 py-0.5 bg-[#EBE3D4]/95 flex-shrink-0 ${stamp.colorClass}`}
              >
                {stamp.text}
              </span>
            )}
          </div>

          <div className="min-w-0">
            <div
              className="font-mono text-xs font-bold text-[#1F1C19] truncate"
              title={value}
            >
              {displayLabel}
            </div>
            {typeof node?.metadata?.full_name === 'string' && node.metadata.full_name && (
              <div className="text-[10px] font-sans text-[#574F46] font-semibold truncate">
                {node.metadata.full_name}
              </div>
            )}
            {metadataSummary && (
              <div className="text-[10px] font-mono text-[#574F46] mt-0.5 truncate" title={metadataSummary}>
                {metadataSummary}
              </div>
            )}
          </div>
        </>
      )}

      {/* VARIANT B: MANILA RULED INDEX CARD */}
      {!isPolaroidVariant && !isStickyVariant && (
        <>
          <div className="flex items-center justify-between gap-1.5 border-b border-[#1F1C19]/20 pb-1 mb-1.5 pt-0.5">
            <div className="flex items-center gap-1.5 min-w-0 text-[#574F46]">
              {getTypeIcon('w-3 h-3 text-[#574F46] flex-shrink-0')}
              <span className="text-[9.5px] font-typewriter font-bold uppercase tracking-wider truncate">
                {getManilaHeader()}
              </span>
            </div>
            {stamp && (
              <span className={`noir-rubber-stamp text-[8px] flex-shrink-0 ${stamp.colorClass}`}>
                {stamp.text}
              </span>
            )}
          </div>

          <div
            className="font-mono text-xs font-bold text-[#1F1C19] truncate"
            title={value}
          >
            {type === 'port' ? `Port :${value}` : displayLabel}
          </div>
          {metadataSummary && (
            <div className="text-[10px] font-mono text-[#574F46] mt-0.5 truncate" title={metadataSummary}>
              {metadataSummary}
            </div>
          )}
        </>
      )}

      {/* VARIANT C: AGED OCHRE STICKY NOTE */}
      {isStickyVariant && (
        <>
          <div className="flex items-center justify-between gap-1.5 mb-1 pt-0.5 text-[#5E4F33]">
            <span className="flex items-center gap-1 text-[9px] font-typewriter font-bold uppercase tracking-wider">
              <StickyNote className="w-3 h-3" />
              PINNED NOTE
            </span>
            {stamp && (
              <span className={`noir-rubber-stamp text-[8px] ${stamp.colorClass}`}>
                {stamp.text}
              </span>
            )}
          </div>
          <div className="font-mono text-[11px] font-bold text-[#2B2317] truncate" title={value}>
            {displayLabel}
          </div>
          {node?.investigatorNotes && (
            <div className="text-[10.5px] italic text-[#3F3524] leading-snug mt-1 line-clamp-3">
              {node.investigatorNotes}
            </div>
          )}
        </>
      )}

      {/* Attached Sticky Note Preview for Polaroid / Manila Cards */}
      {!isStickyVariant && node?.investigatorNotes && (
        <div
          className="noir-sticky-slip mt-2 px-2 py-1 text-[9.5px] italic leading-snug truncate"
          title={node.investigatorNotes}
        >
          {node.investigatorNotes}
        </div>
      )}

      {/* Provenance Attribution */}
      <div className="flex items-center gap-1 text-[9px] font-mono mt-1.5 text-[#574F46]">
        <span className="opacity-75">src:</span>
        <span
          className="px-1 py-0.2 rounded-[2px] border border-[#1F1C19]/20 bg-[#1F1C19]/[0.05] text-[#3B352F] font-semibold truncate max-w-[170px]"
          title={`Discovered via ${prov.provider} (${prov.method})`}
        >
          {prov.provider}
        </span>
      </div>

      {/* Quick Action Bar & Lead-Chaining Shortcuts (Dark Ink on Archival Paper) */}
      <div className="mt-2 pt-1.5 border-t border-[#1F1C19]/15 space-y-1.5">
        {onPivot && (type === 'username' || type === 'associate' || type === 'email' || avatarUrl) && (
          <div className="flex flex-wrap items-center gap-1">
            {(type === 'username' || type === 'associate') && (
              <>
                <button
                  type="button"
                  onClick={(e) => handlePivot(e, ['deep_profile_extractor'])}
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded-[2px] border border-[#1F1C19]/20 bg-[#1F1C19]/[0.05] hover:bg-[#1F1C19]/[0.12] text-[#1F1C19] transition-colors"
                  title="1-Click Deep Profile & Commit Email Extractor"
                >
                  Deep Extract
                </button>
                <button
                  type="button"
                  onClick={(e) => handlePivot(e, ['connection_mapper'])}
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded-[2px] border border-[#1F1C19]/20 bg-[#1F1C19]/[0.05] hover:bg-[#1F1C19]/[0.12] text-[#1F1C19] transition-colors"
                  title="1-Click Mutual Connections & Collaborators Mapper"
                >
                  Mutuals
                </button>
              </>
            )}

            {type === 'email' && (
              <button
                type="button"
                onClick={(e) => handlePivot(e, ['email_correlator', 'breach_credential_hunter'])}
                className="text-[9px] font-mono px-1.5 py-0.5 rounded-[2px] border border-[#1F1C19]/20 bg-[#1F1C19]/[0.05] hover:bg-[#1F1C19]/[0.12] text-[#1F1C19] transition-colors"
                title="1-Click Gravatar, OpenPGP & Breach Lookup"
              >
                Gravatar/PGP
              </button>
            )}

            {avatarUrl && (
              <a
                href={`https://lens.google.com/uploadbyurl?url=${encodeURIComponent(avatarUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-[9px] font-mono px-1.5 py-0.5 rounded-[2px] border border-[#1F1C19]/20 bg-[#1F1C19]/[0.05] hover:bg-[#1F1C19]/[0.12] text-[#1F1C19] transition-colors"
                title="1-Click Reverse Image Search via Google Lens"
              >
                Reverse Img ↗
              </a>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className="text-[10px] font-mono text-[#3B352F] hover:text-[#1F1C19] flex items-center gap-1 hover:bg-[#1F1C19]/[0.08] px-1.5 py-0.5 rounded-[2px] transition-colors"
            title="Copy value to clipboard"
          >
            {copied ? (
              <Check className="w-3 h-3 text-[#395440]" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <div className="flex items-center gap-1">
            {profileUrl && (
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-[10px] font-mono border border-[#1F1C19]/25 bg-[#1F1C19]/[0.08] hover:bg-[#1F1C19]/[0.16] text-[#1F1C19] flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] transition-colors font-semibold"
                title={`Open ${profileUrl} in a new browser tab`}
              >
                <span>Open</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            )}

            {!isPivotable && node && onInspect && (
              <button
                type="button"
                onClick={handleInspect}
                className="text-[10px] font-mono border border-[#1F1C19]/20 bg-[#1F1C19]/[0.05] hover:bg-[#1F1C19]/[0.12] text-[#1F1C19] flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] transition-colors"
                title="Inspect details & remediation"
              >
                <Eye className="w-3 h-3" />
                <span>Inspect</span>
              </button>
            )}

            {onPivot && isPivotable && !profileUrl && (
              <button
                type="button"
                onClick={(e) => handlePivot(e)}
                className="text-[10px] font-mono border border-[#7F2522]/40 bg-[#7F2522]/10 hover:bg-[#7F2522]/20 text-[#6E1F1C] font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] transition-colors"
                title={`Step-scan / Pivot on ${pivotValue}`}
              >
                <span>Pivot</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </button>
            )}

            {profileUrl && node && onInspect && (
              <button
                type="button"
                onClick={handleInspect}
                className="text-[10px] font-mono text-[#3B352F] hover:text-[#1F1C19] flex items-center gap-1 hover:bg-[#1F1C19]/[0.08] px-1.5 py-0.5 rounded-[2px] transition-colors"
                title="Open step-by-step Node Inspector"
              >
                <span>More</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="!opacity-0 !bottom-0" />
      <Handle type="source" position={Position.Right} className="!opacity-0 !right-0" />
    </div>
  );
}

/**
 * Cluster Node: Stacked Manila Evidence Folder
 */
function ClusterNode({ data, id }: NodeProps) {
  const clusterId = String(data.clusterId || '');
  const clusterType = String(data.clusterType || 'items');
  const count = Number(data.count || 0);
  const isExpanded = Boolean(data.isExpanded);
  const hasCritical = Boolean(data.hasCritical);
  const onToggle = data.onToggle as ((id: string) => void) | undefined;
  const tilt = getDeterministicTilt(id) * 0.6;

  const getClusterIcon = () => {
    switch (clusterType) {
      case 'subdomain':
        return <Globe className="w-4 h-4 text-[#4B4237]" />;
      case 'ip':
        return <Server className="w-4 h-4 text-[#395440]" />;
      case 'port':
        return <Layers className="w-4 h-4 text-[#4B4237]" />;
      case 'breach':
        return <Key className="w-4 h-4 text-[#7F2522]" />;
      case 'phone':
        return <Phone className="w-4 h-4 text-[#395440]" />;
      case 'archive':
        return <Archive className="w-4 h-4 text-[#7C5C2B]" />;
      case 'username':
      case 'email':
        return <User className="w-4 h-4 text-[#4B4237]" />;
      default:
        return <FolderTree className="w-4 h-4 text-[#4B4237]" />;
    }
  };

  return (
    <div
      data-testid="cluster-node"
      onClick={() => onToggle?.(clusterId)}
      style={{ transform: `rotate(${tilt}deg)` }}
      className={`relative bg-[#DFD1B8] text-[#1F1C19] border rounded-[2px] p-3 w-[236px] transition-all duration-200 hover:!rotate-0 cursor-pointer select-none group shadow-[3px_3px_0_#C7B698,0_12px_24px_rgba(0,0,0,0.55)] ${
        hasCritical
          ? 'border-[#7F2522]/70 ring-1 ring-[#7F2522]/30'
          : isExpanded
          ? 'border-[#8A724C] ring-1 ring-[#8A724C]/40'
          : 'border-[#B8A382] hover:border-[#8A724C]'
      }`}
    >
      {/* Folder Tab */}
      <div className="absolute -top-[14px] left-2 px-2 py-0.5 bg-[#D4C3A6] border border-b-0 border-[#B8A382] rounded-t-[2px] text-[8.5px] font-typewriter font-bold uppercase tracking-wider text-[#4B4237]">
        FILE GROUP
      </div>
      <div className={`noir-pushpin ${hasCritical ? 'pin-oxblood' : 'pin-brass'}`} />
      <Handle type="target" position={Position.Top} className="!opacity-0 !top-0" />
      <Handle type="target" position={Position.Left} className="!opacity-0 !left-0" />

      <div className="flex items-center justify-between gap-2 mb-1.5 pt-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          {getClusterIcon()}
          <span className="text-xs font-mono font-bold text-[#1F1C19] uppercase truncate">
            {clusterType === 'username' ? 'Social Prints' : `${clusterType}s`}
          </span>
        </div>

        <span
          className={`noir-rubber-stamp text-[9px] flex-shrink-0 ${
            hasCritical ? 'text-[#7F2522]' : 'text-[#4B4237]'
          }`}
        >
          {count} ITEMS
        </span>
      </div>

      <div className="text-[10.5px] font-mono text-[#574F46] flex items-center justify-between">
        <span>{isExpanded ? 'Folder open' : 'Bundled to keep board clear'}</span>
        {hasCritical && (
          <span className="text-[#7F2522] font-bold text-[10px]">Alert</span>
        )}
      </div>

      <div className="mt-2 pt-2 border-t border-[#1F1C19]/15 flex items-center justify-between text-[11px] font-mono text-[#3B352F] group-hover:text-[#1F1C19] font-semibold">
        <span>{isExpanded ? 'Collapse Group' : `Expand All (${count})`}</span>
        {isExpanded ? (
          <ChevronUp className="w-3.5 h-3.5 transition-transform" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 transition-transform" />
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="!opacity-0 !bottom-0" />
      <Handle type="source" position={Position.Right} className="!opacity-0 !right-0" />
    </div>
  );
}

/**
 * Finding Node: Forensic Exposure Clipping
 */
function FindingNode({ data, id }: NodeProps) {
  const finding = data.finding as VulnerabilityFinding | undefined;
  const title = String(data.title || finding?.title || 'Exposure');
  const severity = (data.severity as SeverityLevel) || 'critical';
  const cve = String(data.cveId || finding?.cve_id || finding?.cveId || '');
  const tilt = getDeterministicTilt(id);

  const stampColor =
    severity === 'critical' || severity === 'high'
      ? 'text-[#7F2522]'
      : severity === 'medium'
      ? 'text-[#7C5C2B]'
      : 'text-[#4B5864]';

  return (
    <div
      data-testid="vuln-finding-card"
      style={{ transform: `rotate(${tilt}deg)` }}
      className="relative bg-[#E8DDD0] text-[#1F1C19] border border-[#BDAA92] rounded-[2px] w-[248px] shadow-[0_12px_24px_rgba(0,0,0,0.55)] transition-all duration-200 hover:!rotate-0 cursor-pointer select-none overflow-visible"
    >
      <div className="noir-pushpin pin-oxblood" />
      <Handle type="target" position={Position.Top} className="!opacity-0 !top-0" />
      <Handle type="target" position={Position.Left} className="!opacity-0 !left-0" />

      {/* Matte Charcoal Clipping Banner */}
      <div className="px-2.5 py-1.5 bg-[#231F1C] text-[#EAE2D3] flex items-center justify-between gap-2 rounded-t-[1px]">
        <span className="flex items-center gap-1.5 text-[9.5px] font-typewriter font-bold tracking-wider uppercase">
          <AlertCircle className="w-3 h-3 text-[#C97E79]" />
          SECURITY FINDING
        </span>
      </div>

      <div className="p-2.5 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="font-mono text-xs font-bold text-[#1F1C19] leading-snug line-clamp-2" title={title}>
            {title}
          </div>
          <span className={`noir-rubber-stamp text-[8.5px] flex-shrink-0 ${stampColor}`}>
            {severity}
          </span>
        </div>

        <div className="text-[10px] font-mono text-[#574F46] pt-1 border-t border-[#1F1C19]/15 flex items-center justify-between">
          <span className="truncate">{cve || 'Click for details & fix'}</span>
          <span className="text-[#7F2522] font-bold flex-shrink-0">Inspect →</span>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="!opacity-0 !bottom-0" />
      <Handle type="source" position={Position.Right} className="!opacity-0 !right-0" />
    </div>
  );
}

const nodeTypes = {
  rootSeed: RootSeedNode,
  customEntity: CustomEntityNode,
  clusterNode: ClusterNode,
  findingNode: FindingNode,
};

// -------------------------------------------------------------
// 3. ANTI-OVERLAP LAYOUT ENGINE (AABB COLLISION RESOLVER)
// -------------------------------------------------------------

function resolveNodeCollisions(flowNodes: Node[], rootId: string): Node[] {
  const MIN_DX = 295;
  const MIN_DY = 178;
  const ITERATIONS = 45;

  const positions = flowNodes.map((n) => ({
    id: n.id,
    x: n.position.x,
    y: n.position.y,
    pinned: n.id === rootId,
  }));

  for (let iter = 0; iter < ITERATIONS; iter++) {
    let moved = false;

    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const a = positions[i];
        const b = positions[j];

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (absDx < MIN_DX && absDy < MIN_DY) {
          moved = true;
          const overlapX = MIN_DX - absDx;
          const overlapY = MIN_DY - absDy;

          if (overlapY <= overlapX * 1.35) {
            const dirY = dy >= 0 ? 1 : -1;
            const shiftY = overlapY / 2 + 2;
            if (a.pinned) {
              b.y += dirY * overlapY;
            } else if (b.pinned) {
              a.y -= dirY * overlapY;
            } else {
              a.y -= dirY * shiftY;
              b.y += dirY * shiftY;
            }
          } else {
            const dirX = dx >= 0 ? 1 : -1;
            const shiftX = overlapX / 2 + 2;
            if (a.pinned) {
              b.x += dirX * overlapX;
            } else if (b.pinned) {
              a.x -= dirX * overlapX;
            } else {
              a.x -= dirX * shiftX;
              b.x += dirX * shiftX;
            }
          }
        }
      }
    }

    if (!moved) break;
  }

  return flowNodes.map((node, idx) => ({
    ...node,
    position: {
      x: Math.round(positions[idx].x),
      y: Math.round(positions[idx].y),
    },
  }));
}

function layoutGraphElements(
  rawNodes: SharedEntityNode[],
  edges: SharedEntityEdge[],
  findings: VulnerabilityFinding[] = [],
  target: string,
  targetType: EntityType,
  isScanning: boolean,
  subjectAvatar: string | null | undefined,
  expandedClusters: Set<string>,
  toggleCluster: (clusterId: string) => void,
  layoutMode: GraphLayoutMode,
  clusterThreshold: number,
  categoryFilter: string,
  selectedNodeId?: string,
  onPivot?: (
    target: string,
    type: EntityType,
    customModules?: string[],
    parentNodeId?: string
  ) => void,
  onInspectNode?: (node: SharedEntityNode) => void
): { flowNodes: Node[]; flowEdges: Edge[] } {
  const flowNodes: Node[] = [];
  const flowEdges: Edge[] = [];

  const seenKeys = new Set<string>();
  const nodes = rawNodes.filter((n) => {
    if (
      n.value.trim().toLowerCase() === target.trim().toLowerCase() &&
      (n.metadata?.role === 'seed' || n.metadata?.role === 'identity_seed')
    ) {
      return false;
    }
    if (categoryFilter !== 'all' && categoryFilter !== 'findings') {
      if (categoryFilter === 'username') {
        if (
          n.type !== 'username' &&
          n.type !== 'email' &&
          n.type !== 'phone' &&
          n.type !== 'organization' &&
          n.type !== 'location' &&
          n.type !== 'archive' &&
          n.type !== 'document'
        )
          return false;
      } else if (categoryFilter === 'associate') {
        if (n.type !== 'associate') return false;
      } else if (categoryFilter === 'breach') {
        if (n.type !== 'breach' && n.type !== 'secret') return false;
      } else if (n.type !== categoryFilter) {
        return false;
      }
    } else if (categoryFilter === 'findings') {
      return false;
    }

    const key = `${n.type}:${n.value.trim().toLowerCase()}`;
    if (seenKeys.has(key)) return false;
    seenKeys.add(key);
    return true;
  });

  const visibleFindings =
    categoryFilter === 'all' || categoryFilter === 'findings' ? findings : [];

  const rootId = `root-${target}`;

  const groups: Record<string, SharedEntityNode[]> = {
    username: nodes.filter((n) => n.type === 'username'),
    email: nodes.filter((n) => n.type === 'email'),
    phone: nodes.filter((n) => n.type === 'phone'),
    associate: nodes.filter((n) => n.type === 'associate'),
    archive: nodes.filter((n) => n.type === 'archive' || n.type === 'document'),
    context: nodes.filter((n) => n.type === 'organization' || n.type === 'location'),
    subdomain: nodes.filter((n) => n.type === 'subdomain' || n.type === 'domain'),
    ip: nodes.filter((n) => n.type === 'ip'),
    port: nodes.filter((n) => n.type === 'port'),
    breach: nodes.filter((n) => n.type === 'breach' || n.type === 'secret'),
  };

  const getMinimapColor = (t: string) =>
    t === 'ip' || t === 'associate' || t === 'phone'
      ? '#46634B'
      : t === 'breach' || t === 'secret'
      ? '#8F322C'
      : t === 'email' || t === 'archive' || t === 'organization'
      ? '#9A7F54'
      : '#C9BDA8';

  if (layoutMode === 'tree') {
    const ROOT_X = 80;
    const TIER1_X = 460;
    const TIER2_X = 820;
    const COL_GAP = 310;
    const ROW_GAP = 185;
    const MAX_ROWS_PER_COL = 4;

    let currentBandTopY = 60;
    const activeGroupEntries = Object.entries(groups).filter(([, items]) => items.length > 0);

    activeGroupEntries.forEach(([groupType, groupItems]) => {
      const clusterId = `cluster-${groupType}`;
      const shouldCluster = groupItems.length >= clusterThreshold;
      const isExpanded = expandedClusters.has(clusterId);
      const hasCritical = groupItems.some(
        (item) => item.severity === 'critical' || item.severity === 'high'
      );

      if (shouldCluster && !isExpanded) {
        const clusterY = currentBandTopY + 20;
        flowNodes.push({
          id: clusterId,
          type: 'clusterNode',
          position: { x: TIER1_X, y: clusterY },
          data: {
            clusterId,
            clusterType: groupType,
            count: groupItems.length,
            isExpanded: false,
            hasCritical,
            onToggle: toggleCluster,
            color: hasCritical ? '#8F322C' : '#9A7F54',
          },
        });

        flowEdges.push({
          id: `edge-${rootId}-${clusterId}`,
          source: rootId,
          target: clusterId,
          type: 'yarn',
          data: { yarnKind: hasCritical ? 'critical' : 'primary' },
        });

        currentBandTopY += ROW_GAP + 20;
      } else if (shouldCluster && isExpanded) {
        const rowsInGrid = Math.min(groupItems.length, MAX_ROWS_PER_COL);
        const gridHeight = Math.max(1, rowsInGrid) * ROW_GAP;
        const clusterY = currentBandTopY + Math.max(0, (gridHeight - ROW_GAP) / 2);

        flowNodes.push({
          id: clusterId,
          type: 'clusterNode',
          position: { x: TIER1_X, y: clusterY },
          data: {
            clusterId,
            clusterType: groupType,
            count: groupItems.length,
            isExpanded: true,
            hasCritical,
            onToggle: toggleCluster,
            color: '#9A7F54',
          },
        });

        flowEdges.push({
          id: `edge-${rootId}-${clusterId}`,
          source: rootId,
          target: clusterId,
          type: 'yarn',
          data: { yarnKind: 'cluster' },
        });

        groupItems.forEach((item, index) => {
          const colIdx = Math.floor(index / MAX_ROWS_PER_COL);
          const rowIdx = index % MAX_ROWS_PER_COL;
          const x = TIER2_X + colIdx * COL_GAP;
          const y = currentBandTopY + rowIdx * ROW_GAP;

          flowNodes.push({
            id: item.id,
            type: 'customEntity',
            position: { x, y },
            data: {
              node: item,
              value: item.value,
              label: item.label,
              type: item.type,
              severity: item.severity,
              isSelected: selectedNodeId === item.id,
              onPivot,
              onInspect: onInspectNode,
              color: getMinimapColor(item.type),
            },
          });

          flowEdges.push({
            id: `edge-${clusterId}-${item.id}`,
            source: clusterId,
            target: item.id,
            type: 'yarn',
            data: { yarnKind: item.severity === 'critical' ? 'critical' : 'cluster' },
          });
        });

        currentBandTopY += gridHeight + 45;
      } else {
        groupItems.forEach((item, index) => {
          const y = currentBandTopY + index * ROW_GAP;
          flowNodes.push({
            id: item.id,
            type: 'customEntity',
            position: { x: TIER1_X, y },
            data: {
              node: item,
              value: item.value,
              label: item.label,
              type: item.type,
              severity: item.severity,
              isSelected: selectedNodeId === item.id,
              onPivot,
              onInspect: onInspectNode,
              color: getMinimapColor(item.type),
            },
          });

          flowEdges.push({
            id: `edge-${rootId}-${item.id}`,
            source: rootId,
            target: item.id,
            type: 'yarn',
            data: { yarnKind: item.severity === 'critical' ? 'critical' : 'primary' },
          });
        });

        currentBandTopY += groupItems.length * ROW_GAP + 30;
      }
    });

    const parentFindingCounts: Record<string, number> = {};
    visibleFindings.forEach((finding, idx) => {
      const findingNodeId = `finding-${finding.id}`;
      const targetNodeId = finding.node_id || finding.nodeId;
      const parentFlowNode = targetNodeId
        ? flowNodes.find((n) => n.id === targetNodeId)
        : undefined;

      let x = TIER1_X;
      let y = currentBandTopY + idx * ROW_GAP;

      if (parentFlowNode) {
        const countForParent = parentFindingCounts[parentFlowNode.id] || 0;
        parentFindingCounts[parentFlowNode.id] = countForParent + 1;
        x = parentFlowNode.position.x + COL_GAP;
        y = parentFlowNode.position.y + countForParent * ROW_GAP;
      } else {
        currentBandTopY += ROW_GAP;
      }

      flowNodes.push({
        id: findingNodeId,
        type: 'findingNode',
        position: { x, y },
        data: {
          finding,
          title: finding.title,
          severity: finding.severity,
          cveId: finding.cve_id || finding.cveId,
          color: '#8F322C',
        },
      });

      const sourceNodeId = parentFlowNode ? parentFlowNode.id : rootId;
      flowEdges.push({
        id: `edge-${sourceNodeId}-${findingNodeId}`,
        source: sourceNodeId,
        target: findingNodeId,
        type: 'yarn',
        data: { yarnKind: 'critical' },
      });
    });

    const minY = flowNodes.length > 0 ? Math.min(...flowNodes.map((n) => n.position.y)) : 200;
    const maxY = flowNodes.length > 0 ? Math.max(...flowNodes.map((n) => n.position.y)) : 200;
    const rootY = Math.round((minY + maxY) / 2);

    flowNodes.unshift({
      id: rootId,
      type: 'rootSeed',
      position: { x: ROOT_X, y: rootY },
      data: {
        value: target,
        label: target,
        type: targetType,
        isScanning,
        avatarUrl: subjectAvatar || null,
        color: '#8F322C',
      },
    });
  } else {
    // MODE B: CONCENTRIC RADIAL EVIDENCE BOARD LAYOUT (Matches Approved Comp)
    const centerX = 620;
    const centerY = 460;

    flowNodes.push({
      id: rootId,
      type: 'rootSeed',
      position: { x: centerX - 112, y: centerY - 90 },
      data: {
        value: target,
        label: target,
        type: targetType,
        isScanning,
        avatarUrl: subjectAvatar || null,
        color: '#8F322C',
      },
    });

    const sectorAngles: Record<string, { start: number; end: number; baseRadius: number }> = {
      username: { start: -145, end: -45, baseRadius: 360 },
      email: { start: 145, end: 185, baseRadius: 360 },
      phone: { start: -15, end: 20, baseRadius: 360 },
      associate: { start: -40, end: -18, baseRadius: 430 },
      archive: { start: 35, end: 72, baseRadius: 370 },
      context: { start: 112, end: 140, baseRadius: 380 },
      subdomain: { start: -155, end: -90, baseRadius: 420 },
      ip: { start: -30, end: 25, baseRadius: 420 },
      port: { start: 35, end: 95, baseRadius: 510 },
      breach: { start: 120, end: 175, baseRadius: 420 },
    };

    Object.entries(groups).forEach(([groupType, groupItems]) => {
      if (groupItems.length === 0) return;

      const clusterId = `cluster-${groupType}`;
      const shouldCluster = groupItems.length >= clusterThreshold;
      const isExpanded = expandedClusters.has(clusterId);
      const sector = sectorAngles[groupType] || { start: -60, end: 60, baseRadius: 390 };
      const hasCritical = groupItems.some(
        (item) => item.severity === 'critical' || item.severity === 'high'
      );

      if (shouldCluster && !isExpanded) {
        const midAngleRad = (((sector.start + sector.end) / 2) * Math.PI) / 180;
        const x = centerX + sector.baseRadius * Math.cos(midAngleRad) - 115;
        const y = centerY + sector.baseRadius * Math.sin(midAngleRad) - 55;

        flowNodes.push({
          id: clusterId,
          type: 'clusterNode',
          position: { x, y },
          data: {
            clusterId,
            clusterType: groupType,
            count: groupItems.length,
            isExpanded: false,
            hasCritical,
            onToggle: toggleCluster,
            color: hasCritical ? '#8F322C' : '#9A7F54',
          },
        });

        flowEdges.push({
          id: `edge-${rootId}-${clusterId}`,
          source: rootId,
          target: clusterId,
          type: 'yarn',
          data: { yarnKind: hasCritical ? 'critical' : 'primary' },
        });
      } else {
        let anchorNodeId = rootId;
        if (shouldCluster && isExpanded) {
          const midAngleRad = (((sector.start + sector.end) / 2) * Math.PI) / 180;
          const cx = centerX + (sector.baseRadius - 80) * Math.cos(midAngleRad) - 115;
          const cy = centerY + (sector.baseRadius - 80) * Math.sin(midAngleRad) - 55;

          flowNodes.push({
            id: clusterId,
            type: 'clusterNode',
            position: { x: cx, y: cy },
            data: {
              clusterId,
              clusterType: groupType,
              count: groupItems.length,
              isExpanded: true,
              hasCritical,
              onToggle: toggleCluster,
              color: '#9A7F54',
            },
          });

          flowEdges.push({
            id: `edge-${rootId}-${clusterId}`,
            source: rootId,
            target: clusterId,
            type: 'yarn',
            data: { yarnKind: 'cluster' },
          });
          anchorNodeId = clusterId;
        }

        const count = groupItems.length;
        const angleStep = count === 1 ? 0 : (sector.end - sector.start) / Math.max(1, count - 1);

        groupItems.forEach((item, index) => {
          const angleDeg =
            count === 1 ? (sector.start + sector.end) / 2 : sector.start + index * angleStep;
          const angleRad = (angleDeg * Math.PI) / 180;
          const ringOffset = (index % 2) * 210 + Math.floor(index / 6) * 250;
          const radius = sector.baseRadius + (shouldCluster && isExpanded ? 175 : 0) + ringOffset;

          const x = centerX + radius * Math.cos(angleRad) - 115;
          const y = centerY + radius * Math.sin(angleRad) - 60;

          flowNodes.push({
            id: item.id,
            type: 'customEntity',
            position: { x, y },
            data: {
              node: item,
              value: item.value,
              label: item.label,
              type: item.type,
              severity: item.severity,
              isSelected: selectedNodeId === item.id,
              onPivot,
              onInspect: onInspectNode,
              color: getMinimapColor(item.type),
            },
          });

          flowEdges.push({
            id: `edge-${anchorNodeId}-${item.id}`,
            source: anchorNodeId,
            target: item.id,
            type: 'yarn',
            data: { yarnKind: item.severity === 'critical' ? 'critical' : 'primary' },
          });
        });
      }
    });

    visibleFindings.forEach((finding, idx) => {
      const findingNodeId = `finding-${finding.id}`;
      const angleDeg = -175 + idx * 38;
      const angleRad = (angleDeg * Math.PI) / 180;
      const radius = 530 + (idx % 2) * 190;
      const x = centerX + radius * Math.cos(angleRad) - 120;
      const y = centerY + radius * Math.sin(angleRad) - 55;

      flowNodes.push({
        id: findingNodeId,
        type: 'findingNode',
        position: { x, y },
        data: {
          finding,
          title: finding.title,
          severity: finding.severity,
          cveId: finding.cve_id || finding.cveId,
          color: '#8F322C',
        },
      });

      const targetNodeId = finding.node_id || finding.nodeId;
      const sourceNode =
        targetNodeId && flowNodes.some((n) => n.id === targetNodeId) ? targetNodeId : rootId;

      flowEdges.push({
        id: `edge-${sourceNode}-${findingNodeId}`,
        source: sourceNode,
        target: findingNodeId,
        type: 'yarn',
        data: { yarnKind: 'critical' },
      });
    });
  }

  // Transform Shared Edges as Oxblood Yarn
  edges.forEach((edge) => {
    const sourceExists = flowNodes.some((n) => n.id === edge.source);
    const targetExists = flowNodes.some((n) => n.id === edge.target);

    if (
      sourceExists &&
      targetExists &&
      !flowEdges.some((fe) => fe.source === edge.source && fe.target === edge.target)
    ) {
      flowEdges.push({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: 'yarn',
        label: edge.relation ? edge.relation.replace(/_/g, ' ') : undefined,
        data: { yarnKind: edge.relation?.includes('BREACH') ? 'critical' : 'primary' },
      });
    }
  });

  const collisionFreeNodes = resolveNodeCollisions(flowNodes, rootId);
  return { flowNodes: collisionFreeNodes, flowEdges };
}

// -------------------------------------------------------------
// 4. INNER REACT FLOW CANVAS WRAPPER
// -------------------------------------------------------------

function FlowCanvasInner({
  nodes: sharedNodes,
  edges: sharedEdges,
  findings = [],
  target,
  targetType,
  isScanning,
  subjectAvatar,
  selectedNodeId,
  clusterThreshold = 4,
  defaultLayoutMode = 'radial',
  onSelectNode,
  onSelectFinding,
  onPivot,
}: GraphCanvasProps) {
  const { fitView } = useReactFlow();

  const [expandedClusters, setExpandedClusters] = useState<Set<string>>(new Set());
  const [layoutMode, setLayoutMode] = useState<GraphLayoutMode>(defaultLayoutMode);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  useEffect(() => {
    setLayoutMode(defaultLayoutMode);
  }, [defaultLayoutMode]);

  const toggleCluster = useCallback((clusterId: string) => {
    setExpandedClusters((prev) => {
      const next = new Set(prev);
      if (next.has(clusterId)) {
        next.delete(clusterId);
      } else {
        next.add(clusterId);
      }
      return next;
    });
  }, []);

  const handleExpandAll = useCallback(() => {
    setExpandedClusters(
      new Set([
        'cluster-subdomain',
        'cluster-ip',
        'cluster-port',
        'cluster-breach',
        'cluster-username',
        'cluster-email',
        'cluster-phone',
        'cluster-archive',
        'cluster-associate',
        'cluster-context',
      ])
    );
  }, []);

  const handleCollapseAll = useCallback(() => {
    setExpandedClusters(new Set());
  }, []);

  const userNodePositionsRef = useRef<Map<string, { x: number; y: number }>>(new Map());
  const hasAutoFitTargetRef = useRef<string>('');

  useEffect(() => {
    userNodePositionsRef.current.clear();
    hasAutoFitTargetRef.current = '';
  }, [target]);

  const { initialFlowNodes, initialFlowEdges } = useMemo(() => {
    const { flowNodes, flowEdges } = layoutGraphElements(
      sharedNodes,
      sharedEdges,
      findings,
      target,
      targetType,
      isScanning,
      subjectAvatar,
      expandedClusters,
      toggleCluster,
      layoutMode,
      clusterThreshold,
      categoryFilter,
      undefined,
      onPivot,
      onSelectNode
    );
    return { initialFlowNodes: flowNodes, initialFlowEdges: flowEdges };
  }, [
    sharedNodes,
    sharedEdges,
    findings,
    target,
    targetType,
    isScanning,
    subjectAvatar,
    expandedClusters,
    toggleCluster,
    layoutMode,
    clusterThreshold,
    categoryFilter,
    onPivot,
    onSelectNode,
  ]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialFlowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialFlowEdges);

  const handleCustomNodesChange = useCallback(
    (changes: NodeChange[]) => {
      for (const change of changes) {
        if (change.type === 'position' && change.position) {
          userNodePositionsRef.current.set(change.id, change.position);
        }
      }
      onNodesChange(changes);
    },
    [onNodesChange]
  );

  useEffect(() => {
    setNodes((prevNodes) => {
      const existingPos = new Map<string, { x: number; y: number }>();
      for (const n of prevNodes) {
        existingPos.set(n.id, n.position);
      }

      return initialFlowNodes.map((n) => {
        const userPos = userNodePositionsRef.current.get(n.id);
        if (userPos) {
          return {
            ...n,
            position: userPos,
            data: { ...n.data, isSelected: n.id === selectedNodeId },
          };
        }
        const prevPos = existingPos.get(n.id);
        if (prevPos) {
          return {
            ...n,
            position: prevPos,
            data: { ...n.data, isSelected: n.id === selectedNodeId },
          };
        }
        return {
          ...n,
          data: { ...n.data, isSelected: n.id === selectedNodeId },
        };
      });
    });
    setEdges(initialFlowEdges);
  }, [initialFlowNodes, initialFlowEdges, selectedNodeId, setNodes, setEdges]);

  useEffect(() => {
    setNodes((prev) =>
      prev.map((n) => {
        const isSelected = n.id === selectedNodeId;
        if (n.data?.isSelected !== isSelected) {
          return {
            ...n,
            data: {
              ...n.data,
              isSelected,
            },
          };
        }
        return n;
      })
    );
  }, [selectedNodeId, setNodes]);

  useEffect(() => {
    if (sharedNodes.length > 0 && hasAutoFitTargetRef.current !== target) {
      hasAutoFitTargetRef.current = target;
      const timer = setTimeout(() => {
        fitView({ padding: 0.36, duration: 450 });
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [sharedNodes.length, target, fitView]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({ padding: 0.36, duration: 400 });
    }, 150);
    return () => clearTimeout(timer);
  }, [layoutMode, fitView]);

  const handleAutoTidy = useCallback(() => {
    userNodePositionsRef.current.clear();
    const tidied = resolveNodeCollisions(initialFlowNodes, `root-${target}`);
    setNodes(tidied);
    setEdges(initialFlowEdges);
    setTimeout(() => {
      fitView({ padding: 0.36, duration: 450 });
    }, 60);
  }, [initialFlowNodes, initialFlowEdges, target, setNodes, setEdges, fitView]);

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    target: ContextMenuTarget;
    nodeObj?: SharedEntityNode;
    hasFindings?: boolean;
  } | null>(null);

  const handleNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      event.stopPropagation();

      let targetData: ContextMenuTarget;
      let entityObj: SharedEntityNode | undefined;

      if (node.type === 'rootSeed') {
        entityObj = {
          id: node.id,
          type: targetType,
          value: target,
          label: target,
          severity: 'info',
          metadata: { role: 'seed' },
          discoveredAt: new Date().toISOString(),
        };
        targetData = {
          id: node.id,
          value: target,
          type: targetType,
          severity: 'info',
          label: target,
        };
      } else if (node.type === 'findingNode') {
        const f = node.data?.finding as VulnerabilityFinding | undefined;
        targetData = {
          id: node.id,
          value: String(node.data?.title || f?.title || 'Exposure'),
          type: 'breach',
          severity: (node.data?.severity as SeverityLevel) || 'critical',
          label: f?.cve_id || f?.cveId || 'Security Finding',
        };
      } else if (node.type === 'clusterNode') {
        targetData = {
          id: node.id,
          value: `${node.data?.clusterType} group (${node.data?.count} items)`,
          type: (node.data?.clusterType as EntityType) || 'domain',
          severity: node.data?.hasCritical ? 'critical' : 'info',
          isCluster: true,
          clusterId: String(node.data?.clusterId || ''),
        };
      } else {
        entityObj = node.data?.node as SharedEntityNode | undefined;
        targetData = {
          id: node.id,
          value: String(node.data?.value || entityObj?.value || ''),
          type: (node.data?.type as EntityType) || entityObj?.type || 'domain',
          severity: (node.data?.severity as SeverityLevel) || entityObj?.severity || 'info',
          label: entityObj?.label,
          metadata: entityObj?.metadata,
        };
      }

      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        target: targetData,
        nodeObj: entityObj,
        hasFindings: findings.some(
          (f) =>
            (f.node_id && f.node_id === targetData.id) ||
            (f.nodeId && f.nodeId === targetData.id)
        ),
      });
    },
    [target, targetType, findings]
  );

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setContextMenu(null);
      if (node.type === 'findingNode' && node.data?.finding) {
        onSelectFinding?.(node.data.finding as VulnerabilityFinding);
      } else if (node.type === 'customEntity' && node.data?.node) {
        onSelectNode?.(node.data.node as SharedEntityNode);
      } else if (node.type === 'rootSeed') {
        onSelectNode?.({
          id: node.id,
          type: targetType,
          value: target,
          label: target,
          severity: 'info',
          metadata: { role: 'seed', description: 'Root Reconnaissance Target' },
          discoveredAt: new Date().toISOString(),
        });
      }
    },
    [onSelectFinding, onSelectNode, target, targetType]
  );

  const counts = useMemo(
    () => ({
      all: sharedNodes.length + findings.length,
      username: sharedNodes.filter(
        (n) =>
          n.type === 'username' ||
          n.type === 'email' ||
          n.type === 'phone' ||
          n.type === 'organization' ||
          n.type === 'location' ||
          n.type === 'archive' ||
          n.type === 'document'
      ).length,
      associate: sharedNodes.filter((n) => n.type === 'associate').length,
      subdomain: sharedNodes.filter((n) => n.type === 'subdomain' || n.type === 'domain').length,
      ip: sharedNodes.filter((n) => n.type === 'ip').length,
      port: sharedNodes.filter((n) => n.type === 'port').length,
      findings: findings.length,
    }),
    [sharedNodes, findings]
  );

  return (
    <div className="w-full h-full relative select-none">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={handleCustomNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        onNodeContextMenu={handleNodeContextMenu}
        onPaneClick={() => setContextMenu(null)}
        fitView
        fitViewOptions={{ padding: 0.24 }}
        minZoom={0.15}
        maxZoom={2.5}
        attributionPosition="bottom-left"
        className="noir-corkboard-canvas"
      >
        <Background
          color="#2E2015"
          gap={26}
          size={1.2}
          variant={BackgroundVariant.Dots}
        />

        <Controls
          position="bottom-left"
          showInteractive={false}
          className="!mb-4 !ml-3"
        />

        <MiniMap
          position="bottom-right"
          className="!mb-4 !mr-3"
          nodeColor={(n) => (n.data?.color as string) || '#C9BDA8'}
          maskColor="rgba(16, 12, 9, 0.78)"
        />

        {/* Bottom-Center Layer Filter Pills */}
        <Panel position="bottom-center" className="!mb-4 flex flex-wrap items-center gap-1.5 z-10">
          {[
            { id: 'all', label: 'All Evidence', count: counts.all },
            ...(counts.username > 0
              ? [{ id: 'username', label: 'Profiles & Leads', count: counts.username }]
              : []),
            ...(counts.associate > 0
              ? [{ id: 'associate', label: 'Mutual Circle', count: counts.associate }]
              : []),
            ...(counts.subdomain > 0
              ? [{ id: 'subdomain', label: 'Domains', count: counts.subdomain }]
              : []),
            ...(counts.ip > 0 ? [{ id: 'ip', label: 'IPs', count: counts.ip }] : []),
            ...(counts.port > 0 ? [{ id: 'port', label: 'Ports', count: counts.port }] : []),
            ...(counts.findings > 0
              ? [{ id: 'findings', label: 'Alerts', count: counts.findings }]
              : []),
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setCategoryFilter(pill.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-mono border backdrop-blur-sm transition-all flex items-center gap-1.5 shadow-lg tabular-nums ${
                categoryFilter === pill.id
                  ? 'bg-[#282019] text-[#EAE2D6] border-[#9A7F54]/70 font-semibold'
                  : 'bg-[#161210]/92 text-[#A69989] hover:text-[#EAE2D6] border-[#362B22]'
              }`}
            >
              <span>{pill.label}</span>
              <span
                className={`text-[9px] px-1.5 py-0.2 rounded ${
                  categoryFilter === pill.id
                    ? 'bg-[#8A724C]/25 text-[#D8C29D]'
                    : 'bg-[#221B16] text-[#9E9182]'
                }`}
              >
                {pill.count}
              </span>
            </button>
          ))}
        </Panel>

        {/* Top-Center Layout, Auto-Tidy & Cluster Controls */}
        <Panel position="top-center" className="!mt-3 flex items-center gap-1.5 z-10">
          {isScanning && (
            <div className="bg-[#161210]/94 backdrop-blur-sm border border-[#8A724C]/55 px-2.5 py-1 rounded-md text-[11px] font-mono text-[#D8C29D] flex items-center gap-1.5 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-[#B09366] animate-ping" />
              <span>Tracing Exhibits...</span>
            </div>
          )}

          {/* Layout Mode Switcher: Tree vs Radial */}
          <div className="bg-[#161210]/94 backdrop-blur-sm border border-[#362B22] p-0.5 rounded-md flex items-center gap-0.5 shadow-lg text-[10px] font-mono">
            <button
              type="button"
              onClick={() => setLayoutMode('tree')}
              className={`px-2.5 py-1 rounded flex items-center gap-1 transition-all ${
                layoutMode === 'tree'
                  ? 'bg-[#282019] text-[#EAE2D6] font-semibold border border-[#4A3B2E]'
                  : 'text-[#9E9182] hover:text-[#EAE2D6] border border-transparent'
              }`}
              title="Structured Multi-Tier Tree Layout (Zero Overlap)"
            >
              <GitBranch className="w-3 h-3 text-[#C5B08B]" />
              <span>Tree</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('radial')}
              className={`px-2.5 py-1 rounded flex items-center gap-1 transition-all ${
                layoutMode === 'radial'
                  ? 'bg-[#282019] text-[#EAE2D6] font-semibold border border-[#4A3B2E]'
                  : 'text-[#9E9182] hover:text-[#EAE2D6] border border-transparent'
              }`}
              title="Concentric Radial Corkboard Layout"
            >
              <Compass className="w-3 h-3 text-[#C5B08B]" />
              <span>Radial</span>
            </button>
          </div>

          {/* 1-Click Auto-Tidy Button */}
          <button
            type="button"
            data-testid="auto-tidy-graph-btn"
            onClick={handleAutoTidy}
            className="bg-[#161210]/94 hover:bg-[#241D17] backdrop-blur-sm text-[#D6CEC2] hover:text-[#EAE2D6] border border-[#362B22] px-2.5 py-1 rounded-md text-[11px] font-mono font-medium shadow-lg transition-colors flex items-center gap-1.5"
            title="Auto-tidy and separate any overlapping exhibits"
          >
            <Sparkles className="w-3 h-3 text-[#C5B08B]" />
            <span>Auto-Tidy</span>
          </button>

          {/* Cluster controls */}
          <div className="bg-[#161210]/94 backdrop-blur-sm border border-[#362B22] p-0.5 rounded-md flex items-center gap-1 shadow-lg">
            <button
              type="button"
              onClick={handleExpandAll}
              className="px-2 py-0.5 rounded text-[10px] font-mono text-[#A69989] hover:text-[#EAE2D6] hover:bg-[#241D17] transition-colors"
              title="Expand all grouped folders"
            >
              Expand All
            </button>
            <span className="text-[#4A3B2E]">•</span>
            <button
              type="button"
              onClick={handleCollapseAll}
              className="px-2 py-0.5 rounded text-[10px] font-mono text-[#A69989] hover:text-[#EAE2D6] hover:bg-[#241D17] transition-colors"
              title="Fold clusters into stacked manila folders"
            >
              Fold All
            </button>
          </div>

          {/* Node and Edge Counter */}
          <div className="bg-[#161210]/94 backdrop-blur-sm border border-[#362B22] px-2.5 py-1 rounded-md text-[11px] font-mono text-[#9E9182] flex items-center gap-1.5 shadow-lg tabular-nums">
            <span className="text-[#EAE2D6] font-semibold">{nodes.length} Nodes</span>
            <span className="text-[#4A3B2E]">•</span>
            <span>{edges.length} Links</span>
          </div>

          {/* Fit View Button */}
          <button
            type="button"
            onClick={() => fitView({ padding: 0.24, duration: 400 })}
            className="bg-[#161210]/94 hover:bg-[#241D17] backdrop-blur-sm text-[#D6CEC2] border border-[#362B22] p-1.5 rounded-md text-xs font-mono shadow-lg transition-colors flex items-center gap-1"
            title="Fit View to Screen"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#A69989]" />
          </button>
        </Panel>
      </ReactFlow>

      {/* Right-Click Context Menu */}
      {contextMenu && (
        <GraphContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          target={contextMenu.target}
          hasFindings={contextMenu.hasFindings}
          onClose={() => setContextMenu(null)}
          onPivot={(pTarget, pType) => onPivot?.(pTarget, pType)}
          onToggleCluster={(cid) => toggleCluster(cid)}
          onInspectNode={() => {
            if (contextMenu.nodeObj) {
              onSelectNode?.(contextMenu.nodeObj);
            }
          }}
          onInspectFindings={() => {
            const matched = findings.find(
              (f) =>
                (f.node_id && f.node_id === contextMenu.target.id) ||
                (f.nodeId && f.nodeId === contextMenu.target.id)
            );
            if (matched) {
              onSelectFinding?.(matched);
            }
          }}
        />
      )}
    </div>
  );
}

export function GraphCanvas(props: GraphCanvasProps) {
  return (
    <div className="flex-1 w-full h-full relative overflow-hidden bg-[#14100D]">
      <ReactFlowProvider>
        <FlowCanvasInner {...props} />
      </ReactFlowProvider>
    </div>
  );
}
