import { useContext, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import { AuthContext } from '../context/AuthContext.jsx';
import { getApiError } from '../services/api.js';

export default function Register() {
	const { user, signUp } = useContext(AuthContext);
	const navigate = useNavigate();
	const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(false);
	if (user) return <Navigate to="/" replace />;

	function update(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
	async function submit(event) {
		event.preventDefault();
		setError('');
		if (form.password !== form.confirmPassword) return setError('Passwords do not match');
		setLoading(true);
		try {
			await signUp({ name: form.name, email: form.email, password: form.password });
			navigate('/', { replace: true });
		} catch (requestError) { setError(getApiError(requestError)); }
		finally { setLoading(false); }
	}

	return (
		<div className="auth-page">
			<aside className="auth-aside">
				<div className="brand-lockup"><span className="brand-mark">O</span><span>OpsDesk<small>Service operations</small></span></div>
				<div className="auth-aside-copy"><div className="eyebrow">ENGINEER WORKSPACE</div><h1>Make work visible.</h1><p>Bring incident context, ownership, and progress into one shared operational view.</p></div>
				<div className="auth-footer">Registration creates an Engineer account.</div>
			</aside>
			<main className="auth-main"><div className="auth-form-wrap">
				<div className="eyebrow">GET STARTED</div><h2>Create your account</h2><p>Join your team’s incident workspace.</p>
				<form className="auth-form" onSubmit={submit}>
					{error && <div className="alert alert-error" role="alert">{error}</div>}
					<Input label="Full name" name="name" autoComplete="name" value={form.name} onChange={update} required minLength={2} maxLength={80} />
					<Input label="Work email" name="email" type="email" autoComplete="email" value={form.email} onChange={update} required />
					<Input label="Password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={update} required minLength={8} maxLength={72} />
					<Input label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={update} required />
					<Button type="submit" loading={loading}>Create engineer account</Button>
				</form>
				<div className="auth-switch">Already registered? <Link to="/login">Sign in</Link></div>
			</div></main>
		</div>
	);
}
