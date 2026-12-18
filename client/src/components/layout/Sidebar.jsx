import { NavLink } from 'react-router-dom';

export default function Sidebar({ open, onNavigate }) {
	return (
		<>
			{open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={onNavigate} />}
			<aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
				<div className="brand-lockup"><span className="brand-mark">O</span><span>OpsDesk<small>Service operations</small></span></div>
				<div className="nav-caption">WORKSPACE</div>
				<nav aria-label="Primary navigation">
					<NavLink to="/" end onClick={onNavigate}><span className="nav-glyph">▦</span>Overview</NavLink>
					<NavLink to="/incidents" onClick={onNavigate}><span className="nav-glyph">≡</span>Incidents</NavLink>
				</nav>
				<div className="sidebar-footer"><span className="online-dot" /> Operations workspace</div>
			</aside>
		</>
	);
}
