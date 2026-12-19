
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/MainLayout';

import Analytics from './pages/Analytics';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import Interviews from './pages/Interviews';
import Profile from './pages/Profile';
import Resumes from './pages/Resumes';

import './App.css';

const HomeRedirect = () => {
    const { isAuthenticated } = useAuth();

    return (
        <Navigate
            to={isAuthenticated ? '/dashboard' : '/login'}
            replace
        />
    );
};

function AppRoutes() {
    return (
        <Routes>

            {/* Public Routes */}
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>

                <Route element={<MainLayout />}>

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/applications"
                        element={<Applications />}
                    />

                    <Route
                        path="/interviews"
                        element={<Interviews />}
                    />

                    <Route
                        path="/profile"
                        element={<Profile />}
                    />

                    <Route
                        path="/resumes"
                        element={<Resumes />}
                    />

                    <Route
                        path="/analytics"
                        element={<Analytics />}
                    />

                </Route>
            </Route>

            {/* Fallback Route */}
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>
    );
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
