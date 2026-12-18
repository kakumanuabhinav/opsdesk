export default function Button({ children, variant = 'primary', loading = false, disabled = false, className = '', ...props }) {
	return (
		<button
			className={`button button-${variant} ${className}`.trim()}
			disabled={loading || disabled}
			{...props}
		>
			{loading ? <span className="button-spinner" aria-label="Loading" /> : children}
		</button>
	);
}
