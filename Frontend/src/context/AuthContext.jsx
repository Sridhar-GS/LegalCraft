import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { useApi } from "../hooks/useApi.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem("lc_token") || "");
    const [user, setUser] = useState(() => {
        const raw = localStorage.getItem("lc_user");
        if (!raw) return null;
        try {
            return JSON.parse(raw);
        } catch (err) {
            console.warn("Failed to parse stored user, resetting", err);
            localStorage.removeItem("lc_user");
            return null;
        }
    });

    const api = useApi(token);

    useEffect(() => {
        if (token) localStorage.setItem("lc_token", token);
        else localStorage.removeItem("lc_token");
    }, [token]);

    useEffect(() => {
        if (user) localStorage.setItem("lc_user", JSON.stringify(user));
        else localStorage.removeItem("lc_user");
    }, [user]);

    const login = async ({ email, password }) => {
        const data = await api.login(email, password);
        setToken(data.access_token);
        setUser(data.user);
    };

    const signup = async ({ email, password }) => {
        await api.signup(email, password);
        await login({ email, password });
    };

    const logout = () => {
        setToken("");
        setUser(null);
    };

    const value = useMemo(() => ({ user, token, login, signup, logout, api }), [user, token, api]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
