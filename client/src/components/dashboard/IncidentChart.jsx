import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function IncidentChart({ title, data, color = '#2c75ce' }) {
	return (
		<section className="chart-panel">
			<div className="section-heading"><h2>{title}</h2></div>
			{data.length === 0 ? (
				<div className="chart-empty">No incident data yet</div>
			) : (
				<div className="chart-wrap">
					<ResponsiveContainer width="100%" height="100%">
						<BarChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 4 }}>
							<CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8edf3" />
							<XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#617084', fontSize: 12 }} />
							<YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8390a0', fontSize: 11 }} />
							<Tooltip cursor={{ fill: '#f1f5f9' }} />
							<Bar dataKey="count" fill={color} radius={[4, 4, 0, 0]} maxBarSize={42} />
						</BarChart>
					</ResponsiveContainer>
				</div>
			)}
		</section>
	);
}
