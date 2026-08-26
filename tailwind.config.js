export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      keyframes: {
        sweep: { '0%': { transform: 'translateX(-110%)' }, '100%': { transform: 'translateX(110%)' } },
        breathe: { '0%,100%': { opacity: '0.35' }, '50%': { opacity: '1' } },
        riseIn: { '0%': { opacity: '0', transform: 'translateY(26px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        ping2: { '0%': { transform: 'scale(1)', opacity: '0.7' }, '100%': { transform: 'scale(2.6)', opacity: '0' } },
        ticker: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        scanline: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(1400%)' } }
      },
      animation: {
        sweep: 'sweep 2.4s ease-in-out infinite',
        breathe: 'breathe 2.2s ease-in-out infinite',
        riseIn: 'riseIn .7s cubic-bezier(.16,1,.3,1) both',
        ping2: 'ping2 1.8s cubic-bezier(0,0,.2,1) infinite',
        ticker: 'ticker 38s linear infinite',
        scanline: 'scanline 5s linear infinite'
      }
    }
  },
  plugins: []
}
