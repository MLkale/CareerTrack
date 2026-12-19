
import {
    createContext,
    useContext,
    useState
} from 'react';

import authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        return authService.getCurrentUser();
    });

    const [isAuthenticated, setIsAuthenticated] = useState(
        () => Boolean(localStorage.getItem('token'))
    );

    const login = async (credentials) => {
        const data = await authService.login(credentials);

        setUser({
            userId: data.userId,
            name: data.name,
            email: data.email,
            role: data.role
        });

        setIsAuthenticated(true);

        return data;
    };

    const register = async (userData) => {
        return await authService.register(userData);
    };

    const logout = () => {
        authService.logout();
        setUser(null);
        setIsAuthenticated(false);
    };

    const value = {
        user,
        isAuthenticated,
        login,
        register,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
