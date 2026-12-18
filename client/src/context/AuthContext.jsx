import { createContext, useEffect, useState } from 'react';
import * as authService from '../services/authService.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let active = true;
		authService.getCurrentUser()
			.then(({ data }) => { if (active) setUser(data.data.user); })
			.catch(() => { if (active) setUser(null); })
			.finally(() => { if (active) setLoading(false); });
		return () => { active = false; };
	}, []);

	async function signIn(credentials) {
		const { data } = await authService.login(credentials);
		setUser(data.data.user);
		return data.data.user;
	}

	async function signUp(details) {
		const { data } = await authService.register(details);
		setUser(data.data.user);
		return data.data.user;
	}

	async function signOut() {
		try { await authService.logout(); } finally { setUser(null); }
	}

	return (
		<AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
			{children}
		</AuthContext.Provider>
	);
}
