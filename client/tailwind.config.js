/** @type {import('tailwindcss').Config} */
export default {
	content: ['./index.html', './src/**/*.{js,jsx}'],
	theme: {
		extend: {
			fontFamily: { sans: ['DM Sans', 'Segoe UI', 'sans-serif'] },
			colors: { ink: '#182b43', accent: '#2c75ce', line: '#dce4ed' },
		},
	},
	plugins: [],
};