import { useEffect, useState } from "react";
import { Users, Shield, User, ChevronRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { cn } from "../../utils/cn";

export default function AdminUsers({ onSelect, selectedId }) {
    const { api } = useAuth();
    const [users, setUsers] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let active = true;
        (async () => {
            setLoading(true);
            try {
                const data = await api.fetchAdminUsers();
                if (active) setUsers(data || []);
            } catch (err) {
                if (active) setError(err.message || "Failed to load users");
            } finally {
                if (active) setLoading(false);
            }
        })();
        return () => {
            active = false;
        };
    }, [api]);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[500px]">
            <div className="p-4 border-b border-slate-100 flex items-center gap-2 bg-slate-50 rounded-t-xl">
                <Users className="w-5 h-5 text-brand-600" />
                <h2 className="text-lg font-semibold text-slate-800">Users</h2>
                <div className="ml-auto">
                    <span className="text-xs bg-brand-50 text-brand-700 px-2 py-1 rounded-full border border-brand-200">
                        {users.length} Total
                    </span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
                {error && <p className="text-sm text-red-500 p-2 bg-red-50 rounded">{error}</p>}
                {loading && (
                    <div className="space-y-2 p-2">
                        {[1, 2, 3].map(i => <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />)}
                    </div>
                )}

                {!loading && users.map((user) => (
                    <button
                        key={user.id}
                        onClick={() => onSelect?.(user)}
                        className={cn(
                            "w-full text-left p-3 rounded-xl transition-all flex items-center justify-between group border border-transparent",
                            selectedId === user.id
                                ? "bg-brand-50 border-brand-200 shadow-sm"
                                : "hover:bg-slate-50 hover:border-slate-100"
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                user.role === "admin" ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-slate-500"
                            )}>
                                {user.role === "admin" ? <Shield className="w-4 h-4" /> : <User className="w-4 h-4" />}
                            </div>
                            <div className="min-w-0">
                                <p className={cn("text-sm font-medium truncate", selectedId === user.id ? "text-brand-700" : "text-slate-700")}>
                                    {user.email}
                                </p>
                                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                                    {user.role}
                                </p>
                            </div>
                        </div>
                        <ChevronRight className={cn("w-4 h-4 transition-transform", selectedId === user.id ? "text-brand-600 translate-x-1" : "text-slate-300 opacity-0 group-hover:opacity-100")} />
                    </button>
                ))}
            </div>
        </div>
    );
}
