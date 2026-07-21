export async function apiCall(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const headers = { ...options.headers };

    // Do not set Content-Type to JSON if sending FormData (Multipart file upload)
    if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`http://localhost:8080/api${endpoint}`, {
        ...options,
        headers
    });

    if (response.status === 401 && !endpoint.includes('/auth/login')) {
        localStorage.clear();
        window.location.href = '/login';
        return response;
    }

    return response;
}
