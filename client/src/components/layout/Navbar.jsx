import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext.jsx';
import Button from '../common/Button.jsx';

export default function Navbar({ onMenu }) {
	const { user, signOut } = useContext(AuthContext);
	const navigate = useNavigate();
	async function logout() {
		await signOut().catch(() => {});
		navigate('/login', { replace: true });
	}
	return (
		<header className="topbar">
			<button className="menu-button" type="button" onClick={onMenu} aria-label="Open navigation">☰</button>
			<div className="topbar-context">Incident operations <span>/</span> Workspace</div>
			<div className="topbar-user">
				<div className="avatar" aria-hidden="true">{user?.name?.slice(0, 1).toUpperCase()}</div>
				<div className="profile-copy"><strong>{user?.name}</strong><span>{user?.role === 'admin' ? 'Administrator' : 'Engineer'}</span></div>
				<Button variant="quiet" onClick={logout}>Sign out</Button>
			</div>
		</header>
	);
}
