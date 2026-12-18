import { useEffect, useRef } from 'react';

export default function Modal({ open, title, onClose, children, size = 'medium' }) {
	const titleRef = useRef(null);
	useEffect(() => {
		if (!open) return undefined;
		titleRef.current?.focus();
		function onKeyDown(event) {
			if (event.key === 'Escape') onClose();
		}
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [open, onClose]);

	if (!open) return null;
	return (
		<div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
			<section className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
				<header className="modal-header">
					<h2 id="modal-title" ref={titleRef} tabIndex={-1}>{title}</h2>
					<button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog">×</button>
				</header>
				{children}
			</section>
		</div>
	);
}
