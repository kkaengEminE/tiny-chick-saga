import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // 파스텔 팔레트 — 배경·UI 카드에 사용
        pastel: {
          sky: '#cfe9ff',
          grass: '#b8e0b0',
          sand: '#fdf1c7',
          coral: '#ffb5a7',
          lilac: '#d8c7ff',
          cream: '#fff8e8',
          ink: '#3a2f2a',
        },
        chick: {
          yellow: '#ffd84d',
          beak: '#f59e0b',
          wing: '#ffc107',
        },
      },
      fontFamily: {
        display: ['"Baloo 2"', 'system-ui', 'sans-serif'],
        script: ['Pacifico', 'cursive'],
      },
      boxShadow: {
        toon: '3px 3px 0 0 rgba(58,47,42,0.9)',
      },
    },
  },
  plugins: [],
};

export default config;
