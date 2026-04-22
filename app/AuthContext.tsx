import { createContext, useContext, useEffect, useState } from "react";
import { apiClient } from "./ApiService";
import { getAuthData, removeAuthToken, setAuthData } from "./AuthStorage";

interface AuthContextType {
    setToken: (token: string, email: string) => Promise<void>;
    isLoading: boolean;
    token: string;
    email: string;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [token, setTokenState] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [email, setEmailState] = useState("");

    useEffect(() => {
        // Response Interceptor to catch any API error and redirect to login
        const interceptor = apiClient.interceptors.response.use(
            (response) => response,
            async (error) => {
                await removeAuthToken();
                setTokenState("");
                setEmailState("");
                return Promise.reject(error);
            }
        );

        const checkAuthStatus = async () => {
            try {
                const data = await getAuthData();
                setToken(data?.token || "", data?.email || "");
            } catch (error) {
                console.log('Initial auth check failed:', error);
            } finally {
                // Add a 2-second delay to show the loading screen as requested
                setTimeout(() => {
                    setIsLoading(false);
                }, 2000);
            }
        };

        checkAuthStatus();

        return () => {
            apiClient.interceptors.response.eject(interceptor);
        };
    }, []);

    const setToken = async (newToken: string, newEmail: string) => {
        await setAuthData(newToken, newEmail);
        setTokenState(newToken);
        setEmailState(newEmail);
    };

    const logout = async () => {
        await removeAuthToken();
        setTokenState("");
        setEmailState("");
    };

    return (
        <AuthContext.Provider value={{ setToken, isLoading, token, logout, email }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuthContext = () => {
    const context = useContext(AuthContext);    
    if (!context) {
        throw new Error('useAuthContext must be used within an AuthProvider');
    }
    return context;
};
