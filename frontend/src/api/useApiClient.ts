import { useAuth } from '../context/AuthContext';
import { useCallback } from 'react';
import { API_BASE_URL, fetchWithTimeout } from './config';

export function useApiClient() {
    const { token, logout } = useAuth();

    const fetchApi = useCallback(async (endpoint: string, options: RequestInit = {}) => {
        const headers = new Headers(options.headers);
        
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }
        
        if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
            headers.set('Content-Type', 'application/json');
        }

        const response = await fetchWithTimeout(`${API_BASE_URL}/api${endpoint}`, {
            ...options,
            headers,
        });

        // Only force-logout if we actually sent a token and the server says it's invalid (401).
        // Do NOT logout on 403 (e.g. friend authorization checks) or network errors.
        if (response.status === 401 && token) {
            logout();
        }

        return response;
    }, [token, logout]);

    return fetchApi;
}
