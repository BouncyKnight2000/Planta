import axios from 'axios';
import { Platform } from 'react-native';
import { getAuthData } from './AuthStorage';
import { ApiResponse, User } from './types';

// Use 10.0.2.2 for Android emulators, localhost for iOS simulators
const baseURL = Platform.select({
    ios: 'http://localhost:3000',
    android: 'http://10.2.0.231:3000', // Keeps your current IP for Android/Physical
    default: 'http://10.2.0.231:3000',
});

export const apiClient = axios.create({
    baseURL,
    timeout: 5000
});

// Request Interceptor: Append token automatically
apiClient.interceptors.request.use(
    async (config) => {
        const data = await getAuthData();
        const token = data?.token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Global error handling
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        return Promise.reject(error);
    }
);

class ApiService {
    static async login(email: string): Promise<User> {
        const response = await apiClient.post('/auth/login', { email });
        return response.data;
    }

    static async getProducts(): Promise<ApiResponse> {
        const response = await apiClient.get('/api/products');
        return response.data;
    }
}

export default ApiService;
