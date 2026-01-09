import AdminUsers from "../components/Admin/AdminUsers.jsx";
import AdminDocs from "../components/Admin/AdminDocs.jsx";
import { useState } from "react";

export default function AdminPanel() {
    const [selectedUser, setSelectedUser] = useState(null);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight font-display">Admin Console</h1>
                <p className="text-slate-500 mt-2">Manage users and system resources.</p>
            </div>

            {/* Layout - Centered Container */}
            <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-8 items-start min-h-[600px]">

                {/* Users List - Left Column (Sidebar Style) */}
                <div className="lg:col-span-1 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-[700px]">
                    <div className="p-4 bg-slate-50 border-b border-slate-200">
                        <h2 className="font-semibold text-slate-900">Registered Users</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        <AdminUsers onSelect={setSelectedUser} selectedId={selectedUser?.id} />
                    </div>
                </div>

                {/* User Details - Right Column */}
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-[700px]">
                    <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                        <h2 className="font-semibold text-slate-900">
                            {selectedUser ? `Actions for ${selectedUser.email}` : "User Details"}
                        </h2>
                        {!selectedUser && <span className="text-xs text-slate-500 italic">Select a user to view details</span>}
                    </div>
                    <div className="flex-1 overflow-y-auto p-6 relative">
                        {selectedUser ? (
                            <AdminDocs selectedUser={selectedUser} />
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                                <svg className="w-16 h-16 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                                <p className="mt-4 text-sm font-medium">Select a user from the list to manage their documents.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
