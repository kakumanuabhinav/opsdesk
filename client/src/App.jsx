import { Outlet, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import Navbar from './components/layout/Navbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Incidents from './pages/Incidents.jsx';
import IncidentDetails from './pages/IncidentDetails.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';
import { useState } from 'react';

function ApplicationLayout() {
	const [navigationOpen, setNavigationOpen] = useState(false);
	return (
		<div className="app-layout min-h-screen">
			<Sidebar open={navigationOpen} onNavigate={() => setNavigationOpen(false)} />
			<div className="app-main">
				<Navbar onMenu={() => setNavigationOpen(true)} />
				<main className="page-content mx-auto"><Outlet /></main>
			</div>
		</div>
	);
}

export default function App() {
	return (
		<Routes>
			<Route path="/login" element={<Login />} />
			<Route path="/register" element={<Register />} />
			<Route element={<ProtectedRoute />}>
				<Route element={<ApplicationLayout />}>
					<Route index element={<Dashboard />} />
					<Route path="incidents" element={<Incidents />} />
					<Route path="incidents/:id" element={<IncidentDetails />} />
				</Route>
			</Route>
			<Route path="*" element={<NotFound />} />
		</Routes>
	);
}
