import { Link } from 'react-router-dom';

export default function NotFound() {
	return <main className="not-found"><div className="eyebrow">404 ERROR</div><h1>Page not found</h1><p>The page may have moved or is no longer available.</p><Link to="/">Return to dashboard</Link></main>;
}
