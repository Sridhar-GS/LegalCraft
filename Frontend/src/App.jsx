import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import DocumentView from "./pages/DocumentView.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";

import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import AppShell from "./components/Layout/AppShell.jsx";
import GlobalError from "./components/GlobalError.jsx";

function PrivateRoute({ children, role }) {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    if (role && user.role !== role) return <Navigate to="/" replace />;
    return children;
}

export default function App() {
    return (
        <GlobalError>
            <AuthProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route
                            path="/"
                            element={
                                <PrivateRoute>
                                    <AppShell>
                                        <Dashboard />
                                    </AppShell>
                                </PrivateRoute>
                            }
                        />
                        <Route
                            path="/documents/:id"
                            element={
                                <PrivateRoute>
                                    <AppShell>
                                        <DocumentView />
                                    </AppShell>
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/admin"
                            element={
                                <PrivateRoute role="admin">
                                    <AppShell>
                                        <AdminPanel />
                                    </AppShell>
                                </PrivateRoute>
                            }
                        />
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </GlobalError>
    );
}
