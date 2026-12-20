import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        vsc: {
          canvas: 'var(--vsc-canvas)',
          sidebar: 'var(--vsc-sidebar)',
          activityBar: 'var(--vsc-activity-bar)',
          panel: 'var(--vsc-panel-bg)',
          dropdown: 'var(--vsc-dropdown-bg)',
          card: 'var(--vsc-card-bg)',
          border: 'var(--vsc-border)',
          borderFocus: 'var(--vsc-border-focus)',
          borderSubtle: 'var(--vsc-border-subtle)',
          text: 'var(--vsc-text-primary)',
          muted: 'var(--vsc-text-secondary)',
          bright: 'var(--vsc-text-bright)',
          blue: 'var(--vsc-accent-blue)',
          blueHover: 'var(--vsc-accent-hover)',
          critical: 'var(--vsc-severity-critical)',
          warning: 'var(--vsc-severity-warning)',
          info: 'var(--vsc-severity-info)',
          success: 'var(--vsc-severity-success)',
          keyword: 'var(--vsc-syntax-keyword)',
          string: 'var(--vsc-syntax-string)',
          number: 'var(--vsc-syntax-number)',
        },
        noir: {
          walnut: '#1A1512',
          espresso: '#14100D',
          header: '#161210',
          recessed: '#100D0B',
          border: '#342A21',
          bone: '#EAE2D3',
          manila: '#E3D6BE',
          ochre: '#D5C89F',
          oxblood: '#7C2D28',
          yarn: '#7F2522',
          brass: '#9A7F54',
          sand: '#C2AD88',
          olive: '#46634B',
          ink: '#1F1C19',
          inkMuted: '#574F46',
        },
      },
      fontFamily: {
        sans: ['Segoe UI', '-apple-system', 'BlinkMacSystemFont', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'Courier New', 'monospace'],
        typewriter: ['"Courier Prime"', '"Cascadia Mono"', '"JetBrains Mono"', '"Courier New"', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
