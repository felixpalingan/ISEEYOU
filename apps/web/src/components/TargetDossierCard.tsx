'use client';

import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  Globe,
  Users,
  Clock,
  ExternalLink,
  Search,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  ArrowRight,
  Camera,
  Fingerprint,
  Layers,
  Radar,
  Copy,
  Check,
  ImagePlus,
} from 'lucide-react';
import { TargetDossier, EntityType } from '@iseeyou/shared-types';
import { cn } from '@/lib/utils';

interface TargetDossierCardProps {
  dossier: TargetDossier;
  targetType: EntityType;
  riskScore: number;
  isScanning: boolean;
  onPivotLead: (value: string, type: EntityType, modules?: string[]) => void;
  onOpenDorkMatrix: () => void;
  isCollapsedControlled?: boolean;
  onToggleCollapse?: () => void;
}

export function TargetDossierCard({
  dossier,
  targetType,
  riskScore,
  isScanning,
  onPivotLead,
  onOpenDorkMatrix,
  isCollapsedControlled,
  onToggleCollapse,
}: TargetDossierCardProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed =
    isCollapsedControlled !== undefined ? isCollapsedControlled : internalCollapsed;

  const toggleCollapse = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      setInternalCollapsed((prev) => !prev);
    }
  };

  const [activeTab, setActiveTab] = useState<'dossier' | 'circle' | 'timeline'>('dossier');
  const [selectedAvatarIdx, setSelectedAvatarIdx] = useState(0);
  const [customPhotoUrl, setCustomPhotoUrl] = useState('');
  const [showPhotoInput, setShowPhotoInput] = useState(false);
  const [copiedItem, setCopiedItem] = useState<string | null>(null);

  const activeAvatar =
    customPhotoUrl.trim() ||
    dossier.avatars[selectedAvatarIdx] ||
    dossier.avatars[0] ||
    null;
  const primaryName = dossier.fullNames[0] || dossier.primaryTarget;

  const openReverseImageSearch = (
    engine: 'lens' | 'yandex' | 'bing' | 'tineye',
    imageUrl: string
  ) => {
    const encoded = encodeURIComponent(imageUrl);
    const urls = {
      lens: `https://lens.google.com/uploadbyurl?url=${encoded}`,
      yandex: `https://yandex.com/images/search?rpt=imageview&url=${encoded}`,
      bing: `https://www.bing.com/images/search?view=detailv2&iss=sbi&q=imgurl:${encoded}`,
      tineye: `https://tineye.com/search?url=${encoded}`,
    };
    window.open(urls[engine], '_blank', 'noopener,noreferrer');
  };

  const handleCopyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedItem(key);
    setTimeout(() => setCopiedItem(null), 1500);
  };

  return (
    <aside
      data-testid="target-dossier-card"
      className={cn(
        'flex flex-col bg-[#1A1512]/96 backdrop-blur-md border border-[#362B22] rounded-lg shadow-2xl overflow-hidden text-xs text-[#D6CEC2] select-none z-20 transition-all',
        isCollapsed ? 'w-[220px]' : 'w-[305px] max-h-[calc(100vh-90px)]'
      )}
    >
      {/* Header Bar */}
      <div className="px-3 py-2 bg-[#15110E] border-b border-[#342A21] flex items-center justify-between">
        <div className="flex items-center gap-1.5 min-w-0">
          <Fingerprint className="w-3.5 h-3.5 text-[#C5B08B] flex-shrink-0" />
          <span className="font-mono text-[11px] font-semibold tracking-wider uppercase text-[#EAE2D6] truncate">
            Target Dossier
          </span>
          {isScanning && (
            <span className="text-[9px] px-1 py-0.2 rounded bg-[#7C2D28]/25 border border-[#7C2D28]/50 text-[#DFABA6] font-mono">
              ACTIVE
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowPhotoInput((prev) => !prev)}
            className={`p-1 rounded-md transition-colors ${
              showPhotoInput
                ? 'bg-[#8A724C]/25 text-[#D8C29D]'
                : 'hover:bg-[#261E18] text-[#9E9182] hover:text-[#EAE2D6]'
            }`}
            title="Paste custom target photo URL for Reverse Image Search"
          >
            <ImagePlus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleCollapse}
            className="p-1 rounded-md hover:bg-[#261E18] text-[#9E9182] hover:text-[#EAE2D6] transition-colors"
            title={isCollapsed ? 'Expand Dossier' : 'Minimize Dossier'}
          >
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <>
          {/* Target Identity Hero Section (Tilted Bone-Paper Polaroid + Oxblood Risk Meter) */}
          <div className="p-3 border-b border-[#342A21] bg-[#14100D]/70">
            <div className="flex items-start gap-3">
              {/* Tilted Bone-Paper Polaroid Avatar Frame */}
              <div className="relative group flex-shrink-0 w-14 h-16 p-1 pb-3 bg-[#E6DDD0] border border-[#C8BCA6] shadow-md rounded-[2px] -rotate-2 hover:rotate-0 transition-transform">
                <div className="w-full h-full bg-[#24211E] overflow-hidden flex items-center justify-center rounded-[1px]">
                  {activeAvatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activeAvatar}
                      alt={primaryName}
                      className="w-full h-full object-cover grayscale contrast-105 sepia-[0.12] group-hover:grayscale-0 transition-all"
                    />
                  ) : (
                    <svg
                      viewBox="0 0 80 80"
                      className="w-9 h-9 text-[#695F54]"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <circle cx="40" cy="28" r="14" />
                      <path d="M14 74 C16 52, 26 44, 40 44 C54 44, 64 52, 66 74 Z" />
                    </svg>
                  )}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <div className="text-xs font-semibold text-[#EAE2D6] truncate">{primaryName}</div>
                  <button
                    type="button"
                    onClick={() => handleCopyText('primary-name', primaryName)}
                    className="p-0.5 text-[#9E9182] hover:text-[#EAE2D6] transition-colors flex-shrink-0"
                    title="Copy target name/handle"
                  >
                    {copiedItem === 'primary-name' ? (
                      <Check className="w-3 h-3 text-[#9AB8A0]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                </div>
                <div className="text-[10px] text-[#C5B08B] font-mono truncate">
                  {targetType === 'username' ? `@${dossier.primaryTarget}` : dossier.primaryTarget}
                </div>

                {/* Horizontal Matte Oxblood Risk Meter */}
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider">
                    <span className="text-[#9E9182]">RISK</span>
                    <span className="text-[#D69A94] font-semibold tabular-nums">{riskScore}/100</span>
                  </div>
                  <div className="w-full h-1.5 rounded-sm bg-[#100D0B] border border-[#2F251D] overflow-hidden">
                    <div
                      className="h-full bg-[#8A322D] transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(0, riskScore))}%` }}
                    />
                  </div>
                </div>

                {/* Discovered Aliases / Full Names */}
                {dossier.fullNames.length > 1 && (
                  <div className="text-[9px] text-[#9E9182] truncate mt-1">
                    AKA: {dossier.fullNames.slice(1).join(', ')}
                  </div>
                )}

                {/* Location & Affiliation Badges */}
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {dossier.locations.slice(0, 2).map((loc) => (
                    <span
                      key={loc}
                      className="inline-flex items-center gap-1 text-[9px] px-1 py-0.2 rounded bg-[#241D17] text-[#CFC4B4] border border-[#382D24]"
                    >
                      <MapPin className="w-2.5 h-2.5 text-[#9E9182]" />
                      <span className="truncate max-w-[105px]">{loc}</span>
                    </span>
                  ))}
                  {dossier.organizations.slice(0, 2).map((org) => (
                    <span
                      key={org}
                      className="inline-flex items-center gap-1 text-[9px] px-1 py-0.2 rounded bg-[#241D17] text-[#D8C29D] border border-[#382D24]"
                    >
                      <Building2 className="w-2.5 h-2.5 text-[#C5B08B]" />
                      <span className="truncate max-w-[105px]">{org}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Multi-Avatar Switcher */}
            {dossier.avatars.length > 1 && !customPhotoUrl && (
              <div className="mt-2 flex items-center gap-1">
                <span className="text-[9px] font-mono text-[#9E9182]">Avatars:</span>
                {dossier.avatars.slice(0, 5).map((av, idx) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setSelectedAvatarIdx(idx)}
                    className={`w-5 h-5 max-w-[20px] max-h-[20px] rounded overflow-hidden border transition-all ${
                      selectedAvatarIdx === idx
                        ? 'border-[#C5B08B] ring-1 ring-[#9A7F54]/45'
                        : 'border-[#3A2E24] opacity-60 hover:opacity-100'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={av} alt={`Avatar ${idx + 1}`} className="w-full h-full object-cover grayscale" />
                  </button>
                ))}
              </div>
            )}

            {/* Optional Custom Photo URL Input */}
            {showPhotoInput && (
              <div className="mt-2.5 pt-2.5 border-t border-[#342A21] space-y-1.5">
                <label className="block text-[10px] font-mono text-[#9E9182]">
                  Paste Target Photo URL (IG / LinkedIn / Avatar):
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="url"
                    value={customPhotoUrl}
                    onChange={(e) => setCustomPhotoUrl(e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                    className="flex-1 px-2 py-1 rounded bg-[#100D0B] border border-[#382D24] text-[11px] font-mono text-[#EAE2D6] outline-none focus:border-[#9A7F54]"
                  />
                  {customPhotoUrl && (
                    <button
                      type="button"
                      onClick={() => setCustomPhotoUrl('')}
                      className="px-2 py-1 rounded bg-[#221B16] text-[10px] font-mono text-[#9E9182] hover:text-[#EAE2D6]"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 1-Click Reverse Image Search Bar */}
            {activeAvatar && (
              <div className="mt-2 pt-2 border-t border-[#342A21] flex items-center justify-between gap-1 text-[10px] font-mono">
                <span className="flex items-center gap-1 text-[9px] text-[#9E9182] flex-shrink-0">
                  <Camera className="w-2.5 h-2.5 text-[#C5B08B]" />
                  <span>Reverse:</span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openReverseImageSearch('lens', activeAvatar)}
                    className="px-2 py-0.5 rounded bg-[#221B16] hover:bg-[#2C231C] border border-[#382D24] text-[#DFD6C7] text-[9px] font-mono transition-colors"
                    title="Find other accounts using this photo via Google Lens"
                  >
                    Lens
                  </button>
                  <button
                    type="button"
                    onClick={() => openReverseImageSearch('yandex', activeAvatar)}
                    className="px-2 py-0.5 rounded bg-[#221B16] hover:bg-[#2C231C] border border-[#382D24] text-[#D8C29D] text-[9px] font-mono transition-colors"
                    title="Face & photo matching via Yandex Images"
                  >
                    Yandex
                  </button>
                  <button
                    type="button"
                    onClick={() => openReverseImageSearch('bing', activeAvatar)}
                    className="px-2 py-0.5 rounded bg-[#221B16] hover:bg-[#2C231C] border border-[#382D24] text-[#D6CEC2] text-[9px] font-mono transition-colors"
                    title="Visual search via Bing Images"
                  >
                    Bing
                  </button>
                  <button
                    type="button"
                    onClick={() => openReverseImageSearch('tineye', activeAvatar)}
                    className="px-1.5 py-0.5 rounded bg-[#221B16] hover:bg-[#2C231C] border border-[#382D24] text-[#BCC7D1] text-[9px] font-mono transition-colors"
                    title="Search via TinEye"
                  >
                    TinEye
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sub-Navigation Tabs: Leads | Circle | History */}
          <div className="grid grid-cols-3 border-b border-[#342A21] bg-[#15110E] text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setActiveTab('dossier')}
              className={`py-2 px-1 flex items-center justify-center gap-1.5 font-medium border-b-2 transition-colors tabular-nums ${
                activeTab === 'dossier'
                  ? 'border-[#C5B08B] text-[#EAE2D6] bg-[#211A15]'
                  : 'border-transparent text-[#9E9182] hover:text-[#EAE2D6]'
              }`}
            >
              <Layers className="w-3 h-3 text-[#C5B08B]" />
              <span>Leads ({dossier.emails.length + dossier.socialProfiles.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('circle')}
              className={`py-2 px-1 flex items-center justify-center gap-1.5 font-medium border-b-2 transition-colors tabular-nums ${
                activeTab === 'circle'
                  ? 'border-[#C5B08B] text-[#EAE2D6] bg-[#211A15]'
                  : 'border-transparent text-[#9E9182] hover:text-[#EAE2D6]'
              }`}
            >
              <Users className="w-3 h-3 text-[#9AB8A0]" />
              <span>Circle ({dossier.associates.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('timeline')}
              className={`py-2 px-1 flex items-center justify-center gap-1.5 font-medium border-b-2 transition-colors tabular-nums ${
                activeTab === 'timeline'
                  ? 'border-[#C5B08B] text-[#EAE2D6] bg-[#211A15]'
                  : 'border-transparent text-[#9E9182] hover:text-[#EAE2D6]'
              }`}
            >
              <Clock className="w-3 h-3 text-[#9E9182]" />
              <span>History ({dossier.timeline.length})</span>
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 select-text">
            {activeTab === 'dossier' && (
              <>
                {/* Bio Quotes */}
                {dossier.bios.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#9E9182] font-semibold">
                      Captured Bio
                    </div>
                    {dossier.bios.slice(0, 2).map((b, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-md bg-[#211A15] border border-[#342A21] text-[11px] text-[#D6CEC2] leading-relaxed"
                      >
                        &ldquo;{b.text}&rdquo;
                        <span className="block text-[9px] text-[#8F8375] font-mono mt-1">
                          via {b.platform}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Real Full Names & Family / Campus Affiliations */}
                {(dossier.fullNames.length > 0 || dossier.organizations.length > 0) && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#9E9182] font-semibold">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3 h-3 text-[#C5B08B]" />
                        Names, Family Clan & Affiliations (
                        {dossier.fullNames.length + dossier.organizations.length})
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {dossier.fullNames.map((fn) => (
                        <div
                          key={`fn-${fn}`}
                          className="flex items-center justify-between gap-2 p-2 rounded-md bg-[#211A15] border border-[#342A21]"
                        >
                          <div className="min-w-0">
                            <span className="block font-mono text-[11px] text-[#EAE2D6] font-medium truncate">
                              {fn}
                            </span>
                            <span className="block text-[9px] font-mono text-[#8F8375]">
                              Real Name Lead (Family / Academic / Career Pivot)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onPivotLead(fn, 'username', [
                                'deep_profile_extractor',
                                'connection_mapper',
                                'social_presence_scanner',
                              ])
                            }
                            className="px-2 py-0.5 rounded bg-[#8A724C]/20 hover:bg-[#8A724C]/32 border border-[#9A7F54]/45 text-[#D8C29D] text-[10px] font-mono font-medium flex items-center gap-1 flex-shrink-0 transition-colors"
                            title="Run Deep Full-Name OSINT (Family Clan, Academic, Career & Derived Handles)"
                          >
                            <span>Chain</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                      {dossier.organizations.map((org) => (
                        <div
                          key={`org-${org}`}
                          className="flex items-center justify-between gap-2 p-2 rounded-md bg-[#211A15] border border-[#342A21]"
                        >
                          <div className="min-w-0">
                            <span className="block font-mono text-[11px] text-[#D8C29D] font-medium truncate">
                              {org}
                            </span>
                            <span className="block text-[9px] font-mono text-[#8F8375]">
                              Organization / Campus / Clan Lead
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onPivotLead(
                                org.replace(/^Family Surname:\s*/i, ''),
                                'organization',
                                ['deep_profile_extractor', 'connection_mapper']
                              )
                            }
                            className="px-2 py-0.5 rounded bg-[#46634B]/22 hover:bg-[#46634B]/35 border border-[#46634B]/50 text-[#9AB8A0] text-[10px] font-mono font-medium flex items-center gap-1 flex-shrink-0 transition-colors"
                            title="Investigate this Organization / Family Clan"
                          >
                            <span>Chain</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Extracted Phone Numbers */}
                {dossier.phones && dossier.phones.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#9E9182] font-semibold mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <Phone className="w-3 h-3 text-[#9AB8A0]" />
                        Phone Numbers ({dossier.phones.length})
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {dossier.phones.map((ph) => (
                        <div
                          key={`ph-${ph}`}
                          className="flex items-center justify-between gap-2 p-2 rounded-md bg-[#211A15] border border-[#342A21]"
                        >
                          <div className="min-w-0">
                            <span className="block font-mono text-[11px] text-[#9AB8A0] font-medium truncate">
                              {ph}
                            </span>
                            <span className="block text-[9px] font-mono text-[#8F8375]">
                              Cellular / Messaging Lead
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onPivotLead(ph, 'phone', ['phone_intel'])}
                            className="px-2 py-0.5 rounded bg-[#46634B]/22 hover:bg-[#46634B]/35 border border-[#46634B]/50 text-[#9AB8A0] text-[10px] font-mono font-medium flex items-center gap-1 flex-shrink-0 transition-colors"
                            title="Trace carrier, WhatsApp & Telegram"
                          >
                            <span>Trace</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Extracted Emails */}
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#9E9182] font-semibold mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3 h-3 text-[#C5B08B]" />
                      Extracted Emails ({dossier.emails.length})
                    </span>
                  </div>
                  {dossier.emails.length === 0 ? (
                    <div className="text-[11px] text-[#8F8375] bg-[#15110E] rounded-md p-2.5 border border-[#2F251D]">
                      No emails uncovered yet. Run <strong className="text-[#D6CEC2]">Deep Profile</strong> to scan GitHub commits.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {dossier.emails.map((em) => (
                        <div
                          key={em}
                          className="flex items-center justify-between gap-2 p-2 rounded-md bg-[#211A15] border border-[#342A21]"
                        >
                          <span className="font-mono text-[11px] text-[#D8C29D] truncate">
                            {em}
                          </span>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyText(em, em)}
                              className="p-1 rounded hover:bg-[#2C231C] text-[#9E9182] hover:text-[#EAE2D6]"
                              title="Copy email"
                            >
                              {copiedItem === em ? (
                                <Check className="w-3 h-3 text-[#9AB8A0]" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onPivotLead(em, 'email', [
                                  'email_correlator',
                                  'breach_credential_hunter',
                                ])
                              }
                              className="px-2 py-0.5 rounded bg-[#7F2522]/22 hover:bg-[#7F2522]/35 border border-[#7F2522]/50 text-[#D69A94] text-[10px] font-mono font-medium flex items-center gap-1 transition-colors"
                              title="Trace this email across Gravatar, PGP Keyservers, GitHub & HIBP Breaches"
                            >
                              <span>Trace</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Personal / Organization Domains */}
                {dossier.domains.length > 0 && (
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#9E9182] font-semibold mb-1.5 flex items-center gap-1.5">
                      <Globe className="w-3 h-3 text-[#BCC7D1]" />
                      <span>Linked Domains ({dossier.domains.length})</span>
                    </div>
                    <div className="space-y-1">
                      {dossier.domains.map((dom) => (
                        <div
                          key={dom}
                          className="flex items-center justify-between p-2 rounded-md bg-[#211A15] border border-[#342A21]"
                        >
                          <span className="font-mono text-[11px] text-[#BCC7D1] truncate">
                            {dom}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onPivotLead(dom, 'domain', [
                                'subdomain_dns_resolver',
                                'ip_threat_intel',
                              ])
                            }
                            className="px-2 py-0.5 rounded bg-[#52606D]/25 hover:bg-[#52606D]/40 border border-[#52606D]/50 text-[#BCC7D1] text-[10px] font-mono font-medium flex items-center gap-1 transition-colors"
                          >
                            <span>Scan Web</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Discovered Social & Community Profiles */}
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#9E9182] font-semibold mb-1.5 flex items-center gap-1.5">
                    <User className="w-3 h-3 text-[#C5B08B]" />
                    <span>Confirmed Accounts ({dossier.socialProfiles.length})</span>
                  </div>
                  {dossier.socialProfiles.length === 0 ? (
                    <div className="text-[11px] text-[#8F8375] bg-[#15110E] rounded-md p-2.5 border border-[#2F251D]">
                      Run a scan to enumerate social & developer profiles.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5">
                      {dossier.socialProfiles.map((prof) => (
                        <a
                          key={prof.nodeId}
                          href={prof.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-2 rounded-md bg-[#211A15] hover:bg-[#2B221C] border border-[#342A21] hover:border-[#8A724C] transition-colors group"
                        >
                          <div className="min-w-0">
                            <div className="text-[10px] font-semibold text-[#EAE2D6] truncate">
                              {prof.platform}
                            </div>
                            <div className="text-[9px] text-[#9E9182] font-mono truncate">
                              @{prof.handle}
                            </div>
                          </div>
                          <ExternalLink className="w-3 h-3 text-[#8F8375] group-hover:text-[#C5B08B] flex-shrink-0" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Button to Open Private Account Comment Bypass Dorks */}
                <button
                  type="button"
                  onClick={onOpenDorkMatrix}
                  className="w-full py-2 px-3 rounded-md bg-[#241D17] hover:bg-[#2E251D] border border-[#8A724C]/45 text-[#D8C29D] font-mono text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all"
                >
                  <Radar className="w-3.5 h-3.5 text-[#C5B08B]" />
                  <span>Open Private Account Dork Matrix</span>
                </button>
              </>
            )}

            {activeTab === 'circle' && (
              <div className="space-y-2">
                <div className="text-[10px] font-mono text-[#9E9182] leading-relaxed">
                  <strong className="text-[#EAE2D6]">Mutuals & Co-Authors (Inner Circle):</strong> Click{' '}
                  <span className="text-[#9AB8A0]">Hunt</span> to pivot the investigation onto any close associate.
                </div>
                {dossier.associates.length === 0 ? (
                  <div className="p-3.5 rounded-md bg-[#15110E] border border-[#2F251D] text-center space-y-2">
                    <Users className="w-5 h-5 text-[#8F8375] mx-auto" />
                    <div className="text-[11px] text-[#8F8375]">
                      No mutual connections mapped yet.
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onPivotLead(dossier.primaryTarget, 'username', ['connection_mapper'])
                      }
                      className="px-3 py-1 rounded bg-[#241D17] hover:bg-[#2E251D] border border-[#3E3228] text-[#DFD6C7] text-[10px] font-mono font-medium"
                    >
                      Run Mutual Circle Mapper
                    </button>
                  </div>
                ) : (
                  dossier.associates.map((assoc) => (
                    <div
                      key={assoc.handle}
                      className="flex items-center justify-between gap-2 p-2 rounded-md bg-[#211A15] border border-[#342A21] hover:border-[#46634B]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {assoc.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={assoc.avatarUrl}
                            alt={assoc.handle}
                            className="w-5 h-5 max-w-[20px] max-h-[20px] rounded-full object-cover grayscale border border-[#4A3B2E] flex-shrink-0"
                          />
                        ) : (
                          <div className="w-5 h-5 max-w-[20px] max-h-[20px] rounded-full bg-[#46634B]/25 text-[#9AB8A0] font-mono text-[9px] font-semibold flex items-center justify-center flex-shrink-0">
                            {assoc.handle.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-[#EAE2D6] truncate">
                            @{assoc.handle}
                          </div>
                          <div className="text-[9px] text-[#9AB8A0] font-mono truncate">
                            {assoc.relationship}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onPivotLead(assoc.handle, 'username', [
                            'deep_profile_extractor',
                            'social_presence_scanner',
                          ])
                        }
                        className="px-2.5 py-1 rounded bg-[#46634B]/22 hover:bg-[#46634B]/35 border border-[#46634B]/50 text-[#9AB8A0] text-[10px] font-mono font-medium flex-shrink-0 transition-colors"
                      >
                        Hunt
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'timeline' && (
              <div className="space-y-2.5">
                <div className="text-[10px] font-mono text-[#9E9182]">
                  Chronological Digital Footprint (earliest account creation to latest):
                </div>
                {dossier.timeline.length === 0 ? (
                  <div className="p-3.5 rounded-md bg-[#15110E] border border-[#2F251D] text-center text-[11px] text-[#8F8375]">
                    No account creation timestamps extracted yet. Run{' '}
                    <strong className="text-[#D6CEC2]">Deep Profile</strong> to build the chronological footprint.
                  </div>
                ) : (
                  <div className="relative pl-4 border-l border-[#42352A] space-y-3 py-1">
                    {dossier.timeline.map((item, idx) => (
                      <div key={idx} className="relative">
                        <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-[#C5B08B] border-2 border-[#1A1512]" />
                        <div className="flex items-center justify-between text-[10px] font-mono text-[#C5B08B] font-semibold tabular-nums">
                          <span>{item.year}</span>
                          {item.date && <span className="text-[#8F8375]">{item.date}</span>}
                        </div>
                        <div className="text-[11px] text-[#D6CEC2] mt-0.5">{item.event}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Summary Strip */}
          <div className="px-3.5 py-2 bg-[#14100D] border-t border-[#342A21] flex items-center justify-between text-[10px] font-mono text-[#9E9182] tabular-nums">
            <span className="flex items-center gap-1.5">
              <ShieldAlert className="w-3 h-3 text-[#C97E79]" />
              <span>Breaches: {dossier.breachesCount}</span>
            </span>
            <span>Exposure Index: {riskScore}/100</span>
          </div>
        </>
      )}
    </aside>
  );
}
