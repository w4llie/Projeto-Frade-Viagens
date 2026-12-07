/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#082F63',
        sun: '#FFBE0B',
        brand: '#FF6500',
        leaf: '#35A832',
        paper: '#F8F6F0',
        ink: '#17243A',
        tint: '#FFF3D1',
        tintline: '#FFE08A',
        line: '#E8E4D8',
        muted: '#5B6270',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
