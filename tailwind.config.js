/** @type {import('tailwindcss').Config} */

// Identité EquiFlow : papier, encre, surligneur.
// - paper : fonds chauds (jamais de blanc pur ni de gris froid)
// - ink   : texte et boutons principaux
// - marker: le jaune surligneur, réservé aux accents (soulignés, focus, moments forts)
// - plus / minus : soldes positifs (vert sapin) et négatifs (brique)
// Le gris Tailwind est remplacé par une échelle chaude pour rester cohérent partout.
export default {
  content: [
    "./index.html",
    "./application.html",
    "./app.html",
    "./alternative-tricount.html",
    "./alternative-splitwise.html",
    "./comparatif-applications-partage-depenses.html",
    "./en/**/*.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#F4EFE5',
          raised: '#FBF8F2',
          deep: '#EAE3D5',
        },
        ink: {
          DEFAULT: '#1D1B16',
          soft: '#5E584D',
          muted: '#8F887A',
        },
        line: {
          DEFAULT: '#E2DACB',
          soft: '#ECE6DA',
        },
        marker: {
          DEFAULT: '#F4C93B',
          soft: '#FBEFC2',
          deep: '#C99A0E',
        },
        plus: {
          DEFAULT: '#2E6A4F',
          soft: '#DCEBE1',
        },
        minus: {
          DEFAULT: '#B2472E',
          soft: '#F5DED5',
        },
        // Alias historiques utilisés dans les composants
        primary: '#1D1B16',
        success: '#2E6A4F',
        error: '#B2472E',
        gray: {
          50: '#F8F5EF',
          100: '#F0EBE1',
          200: '#E2DACB',
          300: '#CFC6B4',
          400: '#A59C8A',
          500: '#7E7667',
          600: '#5E584D',
          700: '#45403A',
          800: '#2E2B26',
          900: '#1D1B16',
        },
      },
      fontFamily: {
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"Instrument Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sheet: '1.25rem',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
