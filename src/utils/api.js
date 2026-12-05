import axios from 'axios';
import { API_ORIGIN } from '../config';

const api = axios.create({
    baseURL: API_ORIGIN,
    timeout: 20000
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
        config.headers['x-auth-token'] = token;
    }
    return config;
});

export async function downloadFileFromApi(url, filename) {
    const res = await api.get(url, { responseType: 'blob' });
    const blob = new Blob([res.data], { type: res.headers['content-type'] || 'application/octet-stream' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

export function extractErrorMessage(err, fallback = 'Operation failed') {
    return err?.response?.data?.message || err?.message || fallback;
}

export default api;
