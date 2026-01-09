import { Link, useLocation } from "react-router-dom";
import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { LayoutDashboard, Shield, LogOut, FileText, Menu, X, Rocket } from "lucide-react";

import { cn } from "../../utils/cn";
import Header from "./Header";
import UploadModal from "../Dashboard/UploadModal";

export default function AppShell({ children }) {
    const { user, logout } = useAuth();
    const { pathname } = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [uploadOpen, setUploadOpen] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans">
            {/* Global Header */}
            <Header
                onMenuClick={() => setSidebarOpen(true)}
                onUpload={() => setUploadOpen(true)}
            />

            <UploadModal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} />

            <div className="flex flex-1 pt-16">
                {/* Main Content Area - Full Width */}
                <main className="flex-1 w-full bg-slate-50 p-4 lg:p-8">
                    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {React.Children.map(children, child => {
                            if (React.isValidElement(child)) {
                                return React.cloneElement(child, { onUpload: () => setUploadOpen(true) });
                            }
                            return child;
                        })}
                    </div>
                </main>
            </div>
        </div>
    );
}
