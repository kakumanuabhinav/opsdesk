export default function StatusBadge({ status }) {
	const className = status?.toLowerCase().replaceAll(' ', '-') || 'open';
	return <span className={`badge status-${className}`}>{status || 'Open'}</span>;
}
