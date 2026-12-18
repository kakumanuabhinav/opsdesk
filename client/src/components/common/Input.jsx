export default function Input({ label, error, id, className = '', ...props }) {
	const inputId = id || props.name;
	return (
		<div className={`field ${className}`.trim()}>
			{label && <label htmlFor={inputId}>{label}</label>}
			<input
				id={inputId}
				aria-invalid={Boolean(error)}
				aria-describedby={error ? `${inputId}-error` : undefined}
				{...props}
			/>
			{error && <span className="field-error" id={`${inputId}-error`}>{error}</span>}
		</div>
	);
}
