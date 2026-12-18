import axios from 'axios';

const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL || '/api',
	withCredentials: true,
	headers: { 'Content-Type': 'application/json' },
});

export function getApiError(error) {
	const response = error.response;
	if (!response) {
		return 'Cannot reach the OpsDesk API. Start the backend and check server/.env configuration.';
	}
	if (response.status >= 500) {
		return 'The OpsDesk API is unavailable. Check that the backend is running and MongoDB is reachable.';
	}

	const apiError = response.data?.error;
	if (Array.isArray(apiError?.details) && apiError.details.length > 0) {
		return apiError.details.map((detail) => detail.message).join(' ');
	}
	return apiError?.message || 'The request could not be completed. Check the information and try again.';
}

export default api;
