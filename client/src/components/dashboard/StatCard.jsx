export default function StatCard({ label, value, note, tone = 'blue' }) {
	return (
		<article className={`stat-card stat-${tone}`}>
			<div className="stat-label">{label}</div>
			<div className="stat-value">{value}</div>
			{note && <div className="stat-note">{note}</div>}
		</article>
	);
}
