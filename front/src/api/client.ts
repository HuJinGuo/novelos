import axios from 'axios';

const client = axios.create({
    baseURL: 'http://localhost:8080/api',
    timeout: 300000, // 300s timeout for AI generation
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response interceptor for error handling
client.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Error:', error);
        if (error.response) {
            // Server responded with non-2xx code
            console.error('Data:', error.response.data);
            console.error('Status:', error.response.status);
        } else if (error.request) {
            // No response received
            console.error('No response:', error.request);
        } else {
            // Request setup error
            console.error('Error config:', error.message);
        }
        return Promise.reject(error);
    }
);

export default client;
