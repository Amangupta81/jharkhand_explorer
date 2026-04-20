import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AdminAuthContext = createContext();

export const AdminAuthProvider = ({ children }) => {
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);

    // Using fetch
    const checkAuthStatus = async () => {
        try {
            const response = await fetch('/api/admin/auth/check', { credentials: 'include' });
            const data = await response.json();
            if (data.success) {
                setAdmin(data.admin);
            } else {
                setAdmin(null);
            }
        } catch (error) {
            setAdmin(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuthStatus();
    }, []);

    const loginAdminContext = (adminData) => {
        setAdmin(adminData);
    };

    const logoutAdminContext = async () => {
        try {
            await fetch('/api/admin/auth/logout', { method: 'POST', credentials: 'include' });
            setAdmin(null);
        } catch (error) {
            console.error('Logout failed');
        }
    };

    return (
        <AdminAuthContext.Provider value={{ admin, loading, loginAdminContext, logoutAdminContext, checkAuthStatus }}>
            {children}
        </AdminAuthContext.Provider>
    );
};
