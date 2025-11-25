import axios from "axios";

const baseURL = 'https://tokenized.pythonanywhere.com/api/'

const api = axios.create({
    baseURL: baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
});

const token = localStorage.getItem("admin_access")

if (token)
    api.defaults.headers.common.Authorization = `Bearer ${token}`

api.interceptors.response.use(
    response => response, // Directly return successful responses.
    async error => {
        const originalRequest = error.config;
        if (error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true; // Mark the request as retried to avoid infinite loops.
            try {
                const refreshToken = localStorage.getItem('refreshToken'); // Retrieve the stored refresh token.
                // Make a request to your auth server to refresh the token.
                const response = await axios.post(baseURL + '/api/token/refresh/', {
                    refreshToken,
                });
                const { accessToken } = response.data;
                // Store the new access and refresh tokens.
                localStorage.setItem('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzYzODg4NTAzLCJpYXQiOjE3NjM4NzQxMDMsImp0aSI6ImU3MmIwOTY3YTVhNTQ2OTM5Njc0MjQzOTIxMzYzMGMxIiwidXNlcl9pZCI6IjEifQ.986nDswCP6mBhm7FddqAAGGC1vlpvI_ipESZoKrAe5A', accessToken);
                // Update the authorization header with the new access token.
                api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
                return api(originalRequest); // Retry the original request with the new access token.
            } catch (refreshError) {
                // Handle refresh token errors by clearing stored tokens and redirecting to the login page.
                console.error('Token refresh failed:', refreshError);
                localStorage.removeItem('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzYzODg4NTAzLCJpYXQiOjE3NjM4NzQxMDMsImp0aSI6ImU3MmIwOTY3YTVhNTQ2OTM5Njc0MjQzOTIxMzYzMGMxIiwidXNlcl9pZCI6IjEifQ.986nDswCP6mBhm7FddqAAGGC1vlpvI_ipESZoKrAe5A');
                localStorage.removeItem('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoicmVmcmVzaCIsImV4cCI6MTc2Mzk2MDUwMywiaWF0IjoxNzYzODc0MTAzLCJqdGkiOiJlZDQ0NzE3NGYzZmM0YWZjYjIxOGI0NTI5ZDhjZmY3MCIsInVzZXJfaWQiOiIxIn0.B1iI8u75g96IUvS9-4Lr5RL6OoSI3KtxDNUaZCoEb9c');
                localStorage.removeItem('admin_username Mashuni ham togirlang ismi notogri bolishi mumkin');
                router.push('/login') // react da kanday bosa shundoq yozing
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error); // For all other errors, return the error as is.
    }
);

export default api
