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
        primary: {
          DEFAULT: 'hsl(210, 70%, 50%)',
          dark: 'hsl(210, 70%, 35%)',
          light: 'hsl(210, 70%, 65%)',
        },
        secondary: {
          DEFAULT: 'hsl(30, 60%, 55%)',
        },
        accent: {
          DEFAULT: 'hsl(210, 85%, 65%)',
        },
        surface: 'hsl(210, 10%, 96%)',
        background: 'hsl(210, 5%, 98%)',
        text: {
          DEFAULT: 'hsl(210, 15%, 15%)',
          muted: 'hsl(210, 10%, 45%)',
        },
      },
      fontFamily: {
        heading: ['Space Grotesk', 'sans-serif'],
        body: ['Cormorant Garamond', 'serif'],
      },
      fontSize: {
        'display': ['undefinedpx', { lineHeight: '1.1', letterSpacing: '-0.05em' }],
        'headline': ['undefinedpx', { lineHeight: '1.1', letterSpacing: '-0.025em' }],
        'title': ['undefinedpx', { lineHeight: '1.25' }],
        'subtitle': ['undefinedpx', { lineHeight: '1.5' }],
        'lead': ['undefinedpx', { lineHeight: '1.625' }],
        'body': ['16px', { lineHeight: '1.5' }],
        'small': ['undefinedpx', { lineHeight: '1.5' }],
      },
      transitionTimingFunction: {
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'bounce': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'dramatic': 'cubic-bezier(0.87, 0, 0.13, 1)',
      },
      transitionDuration: {
        'fast': '150ms',
        'normal': '300ms',
        'slow': '500ms',
        'dramatic': '800ms',
      },
    },
  },
  plugins: [],
}