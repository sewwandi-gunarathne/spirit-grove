/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        /* ── Core backgrounds ── */
        forest: {
          deep:  '#0F1F1A',
          moss:  '#1A2E25',
          soft:  '#2F5D50',
          mist:  '#DDEFE6',
        },
        /* ── Magical accents ── */
        spirit: {
          green:  '#6EE7B7',
          blue:   '#7DD3FC',
          purple: '#C4B5FD',
          gold:   '#FDE68A',
        },
        /* ── Melody / audio ── */
        note: {
          hit:    '#34D399',
          played: '#A7F3D0',
          wrong:  '#F87171',
          seq:    '#60A5FA',
        },
        /* ── Spirit identities ── */
        lighthouse: '#38BDF8',
        'forest-child': '#4ADE80',
        sailor:     '#FBBF24',
        /* ── Night mode ── */
        night: {
          bg:   '#020617',
          fog:  '#1E293B',
          glow: '#818CF8',
        },
      },
      backgroundImage: {
        'forest-radial': 'radial-gradient(ellipse at top, #1A2E25, #0F1F1A)',
        'spirit-shimmer': 'linear-gradient(135deg, #0F1F1A 0%, #1A2E25 50%, #0F1F1A 100%)',
      },
      boxShadow: {
        'glow-green':  '0 0 20px rgba(110, 231, 183, 0.45)',
        'glow-blue':   '0 0 20px rgba(125, 211, 252, 0.45)',
        'glow-purple': '0 0 20px rgba(196, 181, 253, 0.45)',
        'glow-gold':   '0 0 20px rgba(253, 230, 138, 0.45)',
      },
      animation: {
        'float':        'float 3s ease-in-out infinite',
        'glow':         'glow-green 2s ease-in-out infinite',
        'glow-purple':  'glow-purple 2s ease-in-out infinite',
        'pulse-gentle': 'pulse-gentle 2s ease-in-out infinite',
        'ripple':       'ripple 1s ease-out infinite',
        'rain':         'rain 1s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':       { transform: 'translateY(-10px)' },
        },
        'glow-green': {
          '0%, 100%': { boxShadow: '0 0 6px rgba(110,231,183,0.3)' },
          '50%':       { boxShadow: '0 0 22px rgba(110,231,183,0.7)' },
        },
        'glow-purple': {
          '0%, 100%': { boxShadow: '0 0 6px rgba(196,181,253,0.3)' },
          '50%':       { boxShadow: '0 0 22px rgba(196,181,253,0.7)' },
        },
        'pulse-gentle': {
          '0%, 100%': { opacity: '0.6' },
          '50%':       { opacity: '1' },
        },
        ripple: {
          '0%':   { transform: 'scale(0.8)', opacity: '0.8' },
          '100%': { transform: 'scale(1.5)', opacity: '0' },
        },
        rain: {
          from: { transform: 'translateY(-100%)' },
          to:   { transform: 'translateY(100vh)' },
        },
      },
    },
  },
  plugins: [],
}