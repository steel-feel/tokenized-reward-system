/** @type {import('tailwindcss').Config} */
export default {
	content: [
		"./index.html",
		"./src/**/*.{js,jsx}"
	],
	theme: {
		extend: {
			fontFamily: {
				sans: ['Inter', 'system-ui', 'sans-serif'],
				display: ['Poppins', 'sans-serif']
			},
			colors: {
				// Modern gradient-friendly color palette
				brand: {
					50: "#f0f9ff",
					100: "#e0f2fe",
					200: "#bae6fd",
					300: "#7dd3fc",
					400: "#38bdf8",
					500: "#0ea5e9",
					600: "#0284c7",
					700: "#0369a1",
					800: "#075985",
					900: "#0c3d66"
				},
				slate: {
					50: "#f8fafc",
					100: "#f1f5f9",
					200: "#e2e8f0",
					300: "#cbd5e1",
					400: "#94a3b8",
					500: "#64748b",
					600: "#475569",
					700: "#334155",
					800: "#1e293b",
					900: "#0f172a"
				},
				// Dark background colors
				dark: {
					bg: "#08111b",
					card: "#0f172a",
					border: "#1e293b",
					hover: "#334155"
				},
				// Accent colors
				accent: {
					primary: "#0ea5e9",
					secondary: "#06b6d4",
					tertiary: "#8b5cf6",
					danger: "#ef4444",
					success: "#10b981",
					warning: "#f59e0b"
				}
			},
			backgroundImage: {
				'gradient-brand': 'linear-gradient(135deg, #0ea5e9 0%, #06b6d4 50%, #8b5cf6 100%)',
				'gradient-dark': 'linear-gradient(135deg, #08111b 0%, #0f172a 100%)',
				'gradient-card': 'linear-gradient(135deg, rgba(15, 23, 42, 0.4) 0%, rgba(30, 41, 59, 0.3) 100%)',
				'gradient-glow': 'radial-gradient(circle at 50% 50%, rgba(14, 165, 233, 0.15) 0%, transparent 70%)'
			},
			boxShadow: {
				'sm-light': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
				'card': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
				'card-hover': '0 20px 25px -5px rgba(14, 165, 233, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.15)',
				'glow': '0 0 20px rgba(14, 165, 233, 0.25)',
				'glow-lg': '0 0 40px rgba(14, 165, 233, 0.35)',
				'inner-glow': 'inset 0 0 20px rgba(14, 165, 233, 0.05)'
			},
			animation: {
				'fade-in': 'fadeIn 0.5s ease-in-out',
				'slide-up': 'slideUp 0.5s ease-out',
				'pulse-soft': 'pulseSoft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
				'float': 'float 3s ease-in-out infinite',
				'shimmer': 'shimmer 2s linear infinite',
				'glow-pulse': 'glowPulse 2s ease-in-out infinite'
			},
			keyframes: {
				fadeIn: {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' }
				},
				slideUp: {
					'0%': { transform: 'translateY(20px)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' }
				},
				pulseSoft: {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.8' }
				},
				float: {
					'0%, 100%': { transform: 'translateY(0px)' },
					'50%': { transform: 'translateY(-10px)' }
				},
				shimmer: {
					'0%': { backgroundPosition: '-1000px 0' },
					'100%': { backgroundPosition: '1000px 0' }
				},
				glowPulse: {
					'0%, 100%': { boxShadow: '0 0 20px rgba(14, 165, 233, 0.25)' },
					'50%': { boxShadow: '0 0 40px rgba(14, 165, 233, 0.4)' }
				}
			}
		}
	},
	plugins: []
}


