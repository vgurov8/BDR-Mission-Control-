/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        noir: {
          950: '#04040a',
          900: '#07070f',
          800: '#0d0d1a',
          700: '#141425',
          600: '#1a1a30',
          500: '#222240',
        },
        neon: {
          green:  '#00ff88',
          cyan:   '#00ccff',
          pink:   '#ff44cc',
          yellow: '#ffcc00',
          orange: '#ff6644',
          teal:   '#44ffcc',
        },
        danger: '#ff2244',
      },
      boxShadow: {
        'neon-green':  '0 0 8px #00ff88, 0 0 20px #00ff8844',
        'neon-cyan':   '0 0 8px #00ccff, 0 0 20px #00ccff44',
        'neon-red':    '0 0 8px #ff2244, 0 0 30px #ff224466',
        'neon-yellow': '0 0 8px #ffcc00, 0 0 20px #ffcc0044',
        'glow-danger': '0 0 15px #ff2244, 0 0 40px #ff224433, inset 0 0 15px #ff224411',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'glow-danger': 'glowDanger 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glowDanger: {
          '0%':   { boxShadow: '0 0 10px #ff2244, 0 0 30px #ff224444' },
          '100%': { boxShadow: '0 0 20px #ff2244, 0 0 60px #ff224466, 0 0 80px #ff224422' },
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
};
