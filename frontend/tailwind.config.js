/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        primary: {
          50:  '#f3f0ff',
          100: '#e9e3ff',
          200: '#d4caff',
          300: '#b3a4ff',
          400: '#8b76ff',
          500: '#6d4fff',
          600: '#5a32f5',
          700: '#4c24e1',
          800: '#3f1fbc',
          900: '#351d99',
        },
        violet: {
          50:  '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        // Brand gradient colors
        brand: {
          from: '#667eea',
          to:   '#764ba2',
        },
        mood: {
          happy:      '#fbbf24',
          sad:        '#60a5fa',
          excited:    '#f97316',
          peaceful:   '#34d399',
          nostalgic:  '#a78bfa',
          grateful:   '#f472b6',
          inspired:   '#fb7185',
          reflective: '#94a3b8',
        },
        surface: {
          50:  '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
        }
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'soft':   '0 4px 24px rgba(102,126,234,0.12)',
        'card':   '0 2px 20px rgba(0,0,0,0.06)',
        'hover':  '0 8px 40px rgba(102,126,234,0.2)',
        'glow':   '0 0 30px rgba(102,126,234,0.25)',
        'inner-glow': 'inset 0 1px 0 rgba(255,255,255,0.1)',
      },
      animation: {
        'fade-in':    'fadeIn 0.4s ease-out',
        'slide-up':   'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in':   'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in':   'scaleIn 0.2s ease-out',
        'float':      'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer':    'shimmer 1.5s infinite',
        'bounce-soft':'bounceSoft 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%':   { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%':   { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-5px)' },
        },
      },
      backgroundImage: {
        'gradient-primary':  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'gradient-warm':     'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'gradient-cool':     'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'gradient-nature':   'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'gradient-sunset':   'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        'gradient-dark':     'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        'mesh-gradient':     'radial-gradient(at 40% 20%, hsla(228,100%,74%,0.3) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(189,100%,56%,0.2) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(355,100%,93%,0.3) 0px, transparent 50%)',
      },
    },
  },
  plugins: [],
}
