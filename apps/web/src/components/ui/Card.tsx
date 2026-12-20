import React from 'react';
import { cn } from '@/lib/utils';

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'bg-[#1D1713] border border-[#342A21] rounded-md overflow-hidden transition-colors shadow-sm',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'px-3 py-2 border-b border-[#342A21] bg-[#161210] flex items-center justify-between text-xs',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h4
      className={cn(
        'text-xs font-bold text-[#EAE2D6] font-mono uppercase tracking-wider',
        className
      )}
      {...props}
    >
      {children}
    </h4>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('p-3 text-xs text-[#D6CEC2]', className)} {...props}>
      {children}
    </div>
  );
}

