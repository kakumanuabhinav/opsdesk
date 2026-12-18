import { useContext, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import { AuthContext } from '../context/AuthContext.jsx';
import { getApiError } from '../services/api.js';

export default function Login() {
	const { user, signIn } = useContext(AuthContext);
	const location = useLocation();
	const navigate = useNavigate();
	const [credentials, setCredentials] = useState({ email: '', password: '' });
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(false);
	if (user) return <Navigate to="/" replace />;

	function update(event) { setCredentials((current) => ({ ...current, [event.target.name]: event.target.value })); }
	async function submit(event) {
		event.preventDefault();
		setError('');
		setLoading(true);
		try {
			await signIn(credentials);
			navigate(location.state?.from?.pathname || '/', { replace: true });
		} catch (requestError) { setError(getApiError(requestError)); }
		finally { setLoading(false); }
	}

	return (
		<div className="auth-page">
			<aside className="auth-aside">
				<div className="brand-lockup"><span className="brand-mark">O</span><span>OpsDesk<small>Service operations</small></span></div>
				<div className="auth-aside-copy"><div className="eyebrow">IT SERVICE MANAGEMENT</div><h1>Keep every incident moving.</h1><p>A clear workspace for reporting, assigning, and resolving the technical issues that matter.</p></div>
				<div className="auth-footer">OpsDesk Incident &amp; Service Management</div>
			</aside>
			<main className="auth-main"><div className="auth-form-wrap">
				<div className="eyebrow">WELCOME BACK</div><h2>Sign in to OpsDesk</h2><p>Use your work account to continue.</p>
				<form className="auth-form" onSubmit={submit}>
					{error && <div className="alert alert-error" role="alert">{error}</div>}
					<Input label="Email address" name="email" type="email" autoComplete="email" value={credentials.email} onChange={update} required />
					<Input label="Password" name="password" type="password" autoComplete="current-password" value={credentials.password} onChange={update} required />
					<Button type="submit" loading={loading}>Sign in</Button>
				</form>
				<div className="auth-switch">New to OpsDesk? <Link to="/register">Create an engineer account</Link></div>
			</div></main>
		</div>
	);
}
