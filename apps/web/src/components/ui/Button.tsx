import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'xs' | 'sm' | 'md' | 'icon';
  isLoading?: boolean;
}

const variantStyles = {
  primary:
    'bg-[#7C2D28] hover:bg-[#913630] text-[#F2EBE0] font-semibold border-[#963B35] shadow-sm focus-visible:ring-2 focus-visible:ring-[#9A7F54]/60',
  secondary:
    'bg-[#221B16] hover:bg-[#2B221C] border-[#382D24] text-[#DFD6C7] hover:text-[#F2EBE0]',
  danger:
    'bg-[#7F2522]/20 hover:bg-[#7F2522]/32 border-[#7F2522]/50 text-[#D69A94] hover:text-[#E8B4AF]',
  ghost:
    'bg-transparent hover:bg-[#261E18] text-[#9E9182] hover:text-[#EAE2D6] border-transparent',
  outline:
    'bg-transparent hover:bg-[#261E18] border-[#3C3026] text-[#CFC4B4] hover:text-[#EAE2D6]',
};

const sizeStyles = {
  xs: 'text-[10px] px-2 py-0.5 rounded-md',
  sm: 'text-xs px-2.5 py-1 rounded-md',
  md: 'text-xs px-3 py-1.5 rounded-md font-medium',
  icon: 'w-7 h-7 p-0 flex items-center justify-center rounded-md',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'secondary',
      size = 'sm',
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center gap-1.5 border transition-all duration-150 select-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed outline-none font-sans',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading && (
          <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin mr-1" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
