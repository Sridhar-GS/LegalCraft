import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { Menu, X, User, LogOut, Shield, Key, Trash2 } from "lucide-react";
import { useState } from "react";
import { cn } from "../../utils/cn";
import ChangePasswordModal from "../Dashboard/ChangePasswordModal.jsx";

import logo from "../../assets/logo.png";

export default function Header({ onMenuClick, onUpload }) {
    const { user, logout } = useAuth();
    const [profileOpen, setProfileOpen] = useState(false);
    const [passwordModalOpen, setPasswordModalOpen] = useState(false);

    const handleClearCache = () => {
        if (window.confirm("Are you sure you want to clear the full local cache? This will reset your session and reload the page.")) {
            localStorage.clear();
            sessionStorage.clear();
            window.location.href = "/login";
        }
    };

    return (
        <>
            <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-4 lg:px-12 shrink-0 z-40 relative">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onMenuClick}
                        className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-lg lg:hidden"
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="flex items-center gap-2">
                            <img src={logo} alt="LegalCraft Logo" className="w-10 h-10 object-contain" />
                        </div>
                        <span className="text-brand-900 font-display font-bold text-2xl tracking-tight">LegalCraft</span>
                    </Link>
                </div>

                <div className="flex items-center gap-6 relative">
                    {/* Profile Dropdown Trigger */}
                    <button
                        onClick={() => setProfileOpen(!profileOpen)}
                        className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm shadow-sm hover:shadow-md transition-all ring-4 ring-brand-50 focus:outline-none focus:ring-brand-100/50"
                    >
                        {user?.email?.[0]?.toUpperCase() || "U"}
                    </button>

                    {profileOpen && (
                        <>
                            <div
                                className="fixed inset-0 z-40"
                                onClick={() => setProfileOpen(false)}
                            />
                            <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-lg border border-slate-100 z-50 py-2 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                                <div className="px-4 py-3 border-b border-slate-100 mb-1">
                                    <p className="text-sm font-bold text-slate-900 truncate">{user?.email}</p>
                                    <p className="text-xs text-slate-500 capitalize flex items-center gap-1 mt-0.5">
                                        <div className={`w-1.5 h-1.5 rounded-full ${user?.role === 'admin' ? 'bg-purple-500' : 'bg-green-500'}`} />
                                        {user?.role || 'User'} Account
                                    </p>
                                </div>

                                <div className="py-1">
                                    {user?.role === 'admin' && (
                                        <Link
                                            to="/admin"
                                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-brand-600 transition-colors"
                                            onClick={() => setProfileOpen(false)}
                                        >
                                            <Shield className="w-4 h-4" />
                                            Admin Console
                                        </Link>
                                    )}

                                    <button
                                        onClick={() => {
                                            setProfileOpen(false);
                                            setPasswordModalOpen(true);
                                        }}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-brand-600 transition-colors text-left"
                                    >
                                        <Key className="w-4 h-4" />
                                        Change Password
                                    </button>

                                    <button
                                        onClick={() => {
                                            setProfileOpen(false);
                                            handleClearCache();
                                        }}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-orange-600 transition-colors text-left"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Clear Full Cache Doc
                                    </button>
                                </div>

                                <div className="border-t border-slate-100 mt-1 pt-1">
                                    <button
                                        onClick={() => {
                                            logout();
                                            setProfileOpen(false);
                                        }}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left font-medium"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Sign Out
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </header>

            <ChangePasswordModal
                isOpen={passwordModalOpen}
                onClose={() => setPasswordModalOpen(false)}
            />
        </>
    );
}
