import { Navigate, Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext.jsx';

export default function ProtectedRoute() {
	const { user, loading } = useContext(AuthContext);
	if (loading) return <div className="screen-loading" role="status">Checking your session...</div>;
	return user ? <Outlet /> : <Navigate to="/login" replace />;
}
