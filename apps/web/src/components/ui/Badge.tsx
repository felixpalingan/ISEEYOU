import React from 'react';
import { cn } from '@/lib/utils';
import { EntityType } from '@iseeyou/shared-types';

export type SeverityVariant = 'critical' | 'high' | 'medium' | 'low' | 'info' | 'success';
export type EntityVariant = EntityType;

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: SeverityVariant | EntityVariant | 'default';
  size?: 'xs' | 'sm' | 'md';
  pulse?: boolean;
}

const variantStyles: Record<string, string> = {
  // Severity variants (Zero-Neon Matte Archival)
  critical: 'bg-[#7F2522]/22 border-[#7F2522]/50 text-[#D69A94] font-semibold',
  high: 'bg-[#8A724C]/20 border-[#8A724C]/45 text-[#D8C29D] font-semibold',
  medium: 'bg-[#8A724C]/16 border-[#8A724C]/38 text-[#D8C29D] font-medium',
  low: 'bg-[#52606D]/22 border-[#52606D]/45 text-[#BCC7D1]',
  info: 'bg-[#241D17] border-[#382D24] text-[#C4B8A8]',
  success: 'bg-[#46634B]/22 border-[#46634B]/48 text-[#9AB8A0] font-medium',

  // Entity type variants (Matte mineral pigments)
  domain: 'bg-[#52606D]/22 border-[#52606D]/45 text-[#BCC7D1] font-mono font-medium',
  subdomain: 'bg-[#52606D]/20 border-[#52606D]/40 text-[#BCC7D1] font-mono',
  ip: 'bg-[#46634B]/22 border-[#46634B]/48 text-[#9AB8A0] font-mono font-medium',
  email: 'bg-[#8A724C]/20 border-[#8A724C]/45 text-[#D8C29D] font-mono font-medium',
  username: 'bg-[#52606D]/22 border-[#52606D]/45 text-[#BCC7D1] font-mono font-medium',
  port: 'bg-[#52606D]/18 border-[#52606D]/40 text-[#BCC7D1] font-mono',
  breach: 'bg-[#7F2522]/22 border-[#7F2522]/50 text-[#D69A94] font-mono font-semibold',
  secret: 'bg-[#7F2522]/22 border-[#7F2522]/50 text-[#D69A94] font-mono font-semibold',
  document: 'bg-[#241D17] border-[#382D24] text-[#C4B8A8] font-mono',
  associate: 'bg-[#46634B]/22 border-[#46634B]/48 text-[#9AB8A0] font-mono font-medium',
  organization: 'bg-[#8A724C]/20 border-[#8A724C]/45 text-[#D8C29D] font-mono font-medium',
  location: 'bg-[#241D17] border-[#382D24] text-[#C4B8A8] font-mono font-medium',
  phone: 'bg-[#46634B]/22 border-[#46634B]/48 text-[#9AB8A0] font-mono font-medium',
  archive: 'bg-[#8A724C]/20 border-[#8A724C]/45 text-[#D8C29D] font-mono font-medium',

  default: 'bg-[#241D17] border-[#382D24] text-[#C4B8A8]',
};

const sizeStyles = {
  xs: 'text-[9px] px-1.5 py-0.5 rounded',
  sm: 'text-[10px] px-1.5 py-0.5 rounded-md',
  md: 'text-xs px-2 py-0.5 rounded-md',
};

export function Badge({
  variant = 'default',
  size = 'sm',
  pulse = false,
  className,
  children,
  ...props
}: BadgeProps) {
  const style = variantStyles[variant] || variantStyles.default;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 border select-none transition-colors tracking-wide tabular-nums',
        style,
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {pulse && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full animate-pulse',
            variant === 'critical' ? 'bg-[#9E3D37]' : 'bg-[#B09366]'
          )}
        />
      )}
      {children}
    </span>
  );
}
