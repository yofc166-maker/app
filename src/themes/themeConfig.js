// ─── FESTIVAL COSMETIC THEMES ─────────────────────────────────────────────────
// Each theme maps CSS custom property names to values.
// Applied to document.documentElement via App.jsx on theme change.

export const THEMES = {
  default: {
    id: 'default',
    nameNp: 'क्लासिक',
    nameEn: 'Classic',
    emoji: '🔴',
    vars: {
      '--color-primary-from': '#DC143C',
      '--color-primary-to':   '#8B0000',
      '--color-secondary-from': '#FF6700',
      '--color-secondary-to':   '#FFB300',
      '--color-accent':       '#FFB300',
      '--bg-base':            '#0d0005',
      '--bg-radial-1':        'rgba(220,20,60,0.12)',
      '--bg-radial-2':        'rgba(255,103,0,0.08)',
      '--bg-radial-3':        'rgba(255,179,0,0.05)',
      '--glow-primary':       'rgba(220,20,60,0.5)',
      '--card-border':        'rgba(255,255,255,0.10)',
    },
  },
  dashain: {
    id: 'dashain',
    nameNp: 'दशैं',
    nameEn: 'Dashain',
    emoji: '🌿',
    vars: {
      '--color-primary-from': '#B8860B',
      '--color-primary-to':   '#7A5C00',
      '--color-secondary-from': '#2E7D32',
      '--color-secondary-to':   '#1B5E20',
      '--color-accent':       '#DAA520',
      '--bg-base':            '#050f03',
      '--bg-radial-1':        'rgba(184,134,11,0.14)',
      '--bg-radial-2':        'rgba(46,125,50,0.10)',
      '--bg-radial-3':        'rgba(218,165,32,0.06)',
      '--glow-primary':       'rgba(184,134,11,0.55)',
      '--card-border':        'rgba(218,165,32,0.20)',
    },
  },
  tihar: {
    id: 'tihar',
    nameNp: 'तिहार',
    nameEn: 'Tihar',
    emoji: '🪔',
    vars: {
      '--color-primary-from': '#F5C518',
      '--color-primary-to':   '#C8960C',
      '--color-secondary-from': '#0D1B6E',
      '--color-secondary-to':   '#060D3A',
      '--color-accent':       '#F5C518',
      '--bg-base':            '#03050f',
      '--bg-radial-1':        'rgba(245,197,24,0.13)',
      '--bg-radial-2':        'rgba(13,27,110,0.15)',
      '--bg-radial-3':        'rgba(245,197,24,0.06)',
      '--glow-primary':       'rgba(245,197,24,0.5)',
      '--card-border':        'rgba(245,197,24,0.18)',
    },
  },
  holi: {
    id: 'holi',
    nameNp: 'होली',
    nameEn: 'Holi',
    emoji: '🎨',
    vars: {
      '--color-primary-from': '#FF3CAC',
      '--color-primary-to':   '#784BA0',
      '--color-secondary-from': '#2B86C5',
      '--color-secondary-to':   '#00C9FF',
      '--color-accent':       '#FFDE03',
      '--bg-base':            '#0a0010',
      '--bg-radial-1':        'rgba(255,60,172,0.12)',
      '--bg-radial-2':        'rgba(43,134,197,0.10)',
      '--bg-radial-3':        'rgba(255,222,3,0.07)',
      '--glow-primary':       'rgba(255,60,172,0.5)',
      '--card-border':        'rgba(255,255,255,0.12)',
    },
  },
};

export const THEME_IDS = Object.keys(THEMES);
