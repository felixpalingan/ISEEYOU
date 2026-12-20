'use client';

import React, { useEffect, useRef, useState } from 'react';
import { EntityType, SeverityLevel } from '@iseeyou/shared-types';
import { Badge } from '@/components/ui/Badge';
import { normalizeTargetForType } from '@/hooks/useScanStream';
import {
  Copy,
  Check,
  ExternalLink,
  ShieldAlert,
  Globe,
  Server,
  Layers,
  Key,
  User,
  Phone,
  Archive,
  X,
  Radio,
  FolderOpen,
  Eye,
} from 'lucide-react';

export interface ContextMenuTarget {
  id: string;
  value: string;
  type: EntityType;
  severity?: SeverityLevel;
  label?: string;
  metadata?: Record<string, unknown>;
  isCluster?: boolean;
  clusterId?: string;
}

interface GraphContextMenuProps {
  x: number;
  y: number;
  target: ContextMenuTarget;
  onClose: () => void;
  onPivot: (target: string, type: EntityType) => void;
  onInspectFindings?: () => void;
  onInspectNode?: () => void;
  onToggleCluster?: (clusterId: string) => void;
  hasFindings?: boolean;
}

export function GraphContextMenu({
  x,
  y,
  target,
  onClose,
  onPivot,
  onInspectFindings,
  onInspectNode,
  onToggleCluster,
  hasFindings = false,
}: GraphContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as HTMLElement)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const adjustedX =
    typeof window !== 'undefined' ? Math.min(Math.max(10, x), window.innerWidth - 280) : x;
  const adjustedY =
    typeof window !== 'undefined' ? Math.min(Math.max(10, y), window.innerHeight - 380) : y;

  const profileUrl =
    typeof target.metadata?.profile_url === 'string'
      ? target.metadata.profile_url
      : /^https?:\/\//i.test(target.value)
      ? target.value
      : null;

  const isPivotableType =
    !target.isCluster &&
    (target.type === 'domain' ||
      target.type === 'subdomain' ||
      target.type === 'ip' ||
      target.type === 'username' ||
      target.type === 'email' ||
      target.type === 'phone');

  const pivotTargetValue =
    typeof target.metadata?.handle === 'string' && target.metadata.handle
      ? target.metadata.handle
      : normalizeTargetForType(target.value, target.type);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(target.value);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      onClose();
    }, 900);
  };

  const handleExecutePivot = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (target.isCluster && target.clusterId && onToggleCluster) {
      onToggleCluster(target.clusterId);
      onClose();
      return;
    }
    if (isPivotableType) {
      onPivot(pivotTargetValue, target.type);
    } else {
      onInspectNode?.();
    }
    onClose();
  };

  const getTypeIcon = () => {
    switch (target.type) {
      case 'subdomain':
      case 'domain':
        return <Globe className="w-4 h-4 text-[#BCC7D1]" />;
      case 'ip':
        return <Server className="w-4 h-4 text-[#9AB8A0]" />;
      case 'port':
        return <Layers className="w-4 h-4 text-[#BCC7D1]" />;
      case 'breach':
      case 'secret':
        return <Key className="w-4 h-4 text-[#D69A94]" />;
      case 'phone':
        return <Phone className="w-4 h-4 text-[#9AB8A0]" />;
      case 'archive':
        return <Archive className="w-4 h-4 text-[#D8C29D]" />;
      case 'username':
      case 'email':
        return <User className="w-4 h-4 text-[#C5B08B]" />;
      default:
        return <Globe className="w-4 h-4 text-[#C5B08B]" />;
    }
  };

  return (
    <div
      ref={menuRef}
      style={{ left: `${adjustedX}px`, top: `${adjustedY}px` }}
      className="fixed z-50 w-64 bg-[#1D1713] border border-[#362B22] rounded-md shadow-2xl shadow-black/80 font-mono text-xs text-[#D6CEC2] select-none overflow-hidden divide-y divide-[#342A21]"
    >
      {/* Header */}
      <div className="p-2.5 bg-[#17120F] flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1 rounded bg-[#241D17] border border-[#3A2E24]">
            {getTypeIcon()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase font-bold text-[#9E9182] truncate">
                {target.isCluster ? 'folder' : target.type}
              </span>
              {target.severity && (
                <Badge variant={target.severity as any} size="xs" className="uppercase font-bold">
                  {target.severity}
                </Badge>
              )}
            </div>
            <div
              className="font-bold text-[#EAE2D6] text-xs truncate max-w-[160px]"
              title={target.value}
            >
              {target.label || target.value}
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="text-[#9E9182] hover:text-[#EAE2D6] p-0.5 rounded hover:bg-[#261E18]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Primary Actions */}
      <div className="p-1 space-y-0.5">
        {profileUrl && (
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="w-full text-left px-2.5 py-1.5 rounded bg-[#46634B]/20 hover:bg-[#46634B]/35 text-[#9AB8A0] hover:text-[#EAE2D6] flex items-center justify-between group transition-colors border border-[#46634B]/40"
          >
            <span className="flex items-center gap-2 font-semibold">
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Profile in Browser</span>
            </span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/30 font-bold">URL ↗</span>
          </a>
        )}

        {target.isCluster && target.clusterId ? (
          <button
            onClick={handleExecutePivot}
            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#2A211A] hover:text-[#EAE2D6] flex items-center justify-between group transition-colors"
          >
            <span className="flex items-center gap-2 font-semibold">
              <FolderOpen className="w-3.5 h-3.5 text-[#C5B08B]" />
              <span>Expand / Collapse Folder</span>
            </span>
          </button>
        ) : (
          <>
            {onInspectNode && (
              <button
                onClick={() => {
                  onInspectNode();
                  onClose();
                }}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#2A211A] hover:text-[#EAE2D6] flex items-center justify-between group transition-colors"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <Eye className="w-3.5 h-3.5 text-[#C5B08B]" />
                  <span>Inspect Node & Step Modules</span>
                </span>
              </button>
            )}

            {isPivotableType && (
              <button
                onClick={handleExecutePivot}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#7C2D28] hover:text-[#F2EBE0] flex items-center justify-between group transition-colors"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <Radio className="w-3.5 h-3.5 text-[#D69A94] group-hover:text-[#F2EBE0]" />
                  <span>Pivot on this Entity</span>
                </span>
                <span className="text-[9px] bg-[#14100D] text-[#C4B8A8] group-hover:text-[#F2EBE0] px-1.5 py-0.5 rounded border border-[#3A2E24] font-bold">
                  {pivotTargetValue.slice(0, 12)}
                </span>
              </button>
            )}
          </>
        )}

        <button
          onClick={handleCopy}
          className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#2A211A] hover:text-[#EAE2D6] flex items-center gap-2 transition-colors"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#9AB8A0]" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-[#9E9182]" />
          )}
          <span>{copied ? 'Copied to Clipboard!' : 'Copy Entity Value'}</span>
        </button>

        {hasFindings && onInspectFindings && (
          <button
            onClick={() => {
              onInspectFindings();
              onClose();
            }}
            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#7F2522]/25 text-[#D69A94] flex items-center gap-2 transition-colors"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[#D69A94]" />
            <span className="font-semibold">Inspect Findings & Playbook</span>
          </button>
        )}
      </div>

      {/* External OSINT Pivots */}
      {!target.isCluster && (
        <div className="p-1.5 bg-[#15110E]">
          <div className="px-2 py-1 text-[10px] font-bold uppercase text-[#8F8375] tracking-wider">
            External Threat Intel Links
          </div>

          <div className="space-y-0.5">
            {(target.type === 'domain' || target.type === 'subdomain' || target.type === 'ip') && (
              <>
                <a
                  href={`https://www.shodan.io/search?query=${encodeURIComponent(target.value)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="px-2 py-1 rounded hover:bg-[#261E18] hover:text-[#EAE2D6] flex items-center justify-between text-[#D6CEC2] transition-colors group"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9E3D37]" />
                    <span>Shodan Host Intel</span>
                  </span>
                  <ExternalLink className="w-3 h-3 text-[#8F8375] group-hover:text-[#EAE2D6]" />
                </a>

                <a
                  href={`https://www.virustotal.com/gui/search/${encodeURIComponent(target.value)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="px-2 py-1 rounded hover:bg-[#261E18] hover:text-[#EAE2D6] flex items-center justify-between text-[#D6CEC2] transition-colors group"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#687A8A]" />
                    <span>VirusTotal Scanner</span>
                  </span>
                  <ExternalLink className="w-3 h-3 text-[#8F8375] group-hover:text-[#EAE2D6]" />
                </a>
              </>
            )}

            {(target.type === 'domain' || target.type === 'subdomain' || profileUrl) && (
              <a
                href={`https://web.archive.org/web/*/${encodeURIComponent(
                  profileUrl || target.value
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="px-2 py-1 rounded hover:bg-[#261E18] hover:text-[#EAE2D6] flex items-center justify-between text-[#D6CEC2] transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B09366]" />
                  <span>Wayback Machine Archive</span>
                </span>
                <ExternalLink className="w-3 h-3 text-[#8F8375] group-hover:text-[#EAE2D6]" />
              </a>
            )}

            {(target.type === 'domain' || target.type === 'subdomain') && (
              <a
                href={`https://crt.sh/?q=${encodeURIComponent(target.value)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="px-2 py-1 rounded hover:bg-[#261E18] hover:text-[#EAE2D6] flex items-center justify-between text-[#D6CEC2] transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7A8C9C]" />
                  <span>crt.sh Certificates</span>
                </span>
                <ExternalLink className="w-3 h-3 text-[#8F8375] group-hover:text-[#EAE2D6]" />
              </a>
            )}

            {target.type === 'ip' && (
              <a
                href={`https://bgp.he.net/ip/${encodeURIComponent(target.value)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="px-2 py-1 rounded hover:bg-[#261E18] hover:text-[#EAE2D6] flex items-center justify-between text-[#D6CEC2] transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5E7862]" />
                  <span>HE BGP Toolkit</span>
                </span>
                <ExternalLink className="w-3 h-3 text-[#8F8375] group-hover:text-[#EAE2D6]" />
              </a>
            )}

            {(target.type === 'username' || target.type === 'email') && (
              <>
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(
                    `"${pivotTargetValue}"`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="px-2 py-1 rounded hover:bg-[#261E18] hover:text-[#EAE2D6] flex items-center justify-between text-[#D6CEC2] transition-colors group"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9A7F54]" />
                    <span>Google Exact Handle Dork</span>
                  </span>
                  <ExternalLink className="w-3 h-3 text-[#8F8375] group-hover:text-[#EAE2D6]" />
                </a>
                <a
                  href={`https://github.com/search?q=${encodeURIComponent(
                    pivotTargetValue
                  )}&type=users`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="px-2 py-1 rounded hover:bg-[#261E18] hover:text-[#EAE2D6] flex items-center justify-between text-[#D6CEC2] transition-colors group"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#687A8A]" />
                    <span>GitHub User Search</span>
                  </span>
                  <ExternalLink className="w-3 h-3 text-[#8F8375] group-hover:text-[#EAE2D6]" />
                </a>
              </>
            )}

            {target.type === 'port' && (
              <a
                href={`https://www.speedguide.net/port.php?port=${encodeURIComponent(
                  target.value.replace(/\D/g, '')
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="px-2 py-1 rounded hover:bg-[#261E18] hover:text-[#EAE2D6] flex items-center justify-between text-[#D6CEC2] transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7A8C9C]" />
                  <span>SpeedGuide Port {target.value} DB</span>
                </span>
                <ExternalLink className="w-3 h-3 text-[#8F8375] group-hover:text-[#EAE2D6]" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
