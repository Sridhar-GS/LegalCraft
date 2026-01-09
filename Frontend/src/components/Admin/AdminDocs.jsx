import { useEffect, useState } from "react";
import { BarChart3, FileText, Calendar, TrendingUp, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { cn } from "../../utils/cn";

export default function AdminDocs({ selectedUser }) {
    const { api } = useAuth();
    const [analytics, setAnalytics] = useState(null);
    const [docs, setDocs] = useState([]);
    const [error, setError] = useState("");
    const [loadingDocs, setLoadingDocs] = useState(false);

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const data = await api.fetchAdminAnalytics();
                if (active) setAnalytics(data.analytics || null);
            } catch (err) {
                if (active) setError(err.message || "Failed to load analytics");
            }
        })();
        return () => {
            active = false;
        };
    }, [api]);

    useEffect(() => {
        if (!selectedUser) return;
        let active = true;
        setLoadingDocs(true);
        setError("");
        (async () => {
            try {
                const data = await api.fetchAdminUserDocuments(selectedUser.id);
                if (active) setDocs(data.documents || []);
            } catch (err) {
                if (active) setError(err.message || "Failed to load documents");
            } finally {
                if (active) setLoadingDocs(false);
            }
        })();
        return () => {
            active = false;
        };
    }, [api, selectedUser]);

    return (
        <div className="space-y-6">
            {/* Analytics Section */}
            {analytics && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Stat icon={User} label="Total Users" value={analytics.total_users} color="brand" />
                    <Stat icon={FileText} label="Total Docs" value={analytics.total_documents} color="brand" />
                    <Stat icon={Calendar} label="Last 7 Days" value={analytics.documents_last_7d} color="emerald" />
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col justify-center">
                        <span className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Top Contributor</span>
                        {analytics.top_users_by_documents?.[0] ? (
                            <div>
                                <p className="font-semibold text-slate-800">User #{analytics.top_users_by_documents[0].user_id}</p>
                                <p className="text-xs text-slate-500">{analytics.top_users_by_documents[0].documents} docs</p>
                            </div>
                        ) : <span className="text-slate-400 text-sm">No data</span>}
                    </div>
                </div>
            )}

            {/* Document List Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[500px]">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-xl">
                    <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-brand-600" />
                        <h2 className="text-lg font-semibold text-slate-800">
                            {selectedUser ? `Documents for ${selectedUser.email}` : "User Documents"}
                        </h2>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                    {error && <p className="text-sm text-red-500 p-2 bg-red-50 rounded">{error}</p>}

                    {!selectedUser && (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2 opacity-75">
                            <User className="w-12 h-12" />
                            <p>Select a user to view their documents</p>
                        </div>
                    )}

                    {selectedUser && loadingDocs && (
                        <div className="space-y-2 p-2">
                            {[1, 2, 3].map(i => <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />)}
                        </div>
                    )}

                    {selectedUser && !loadingDocs && docs.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-slate-500">
                            <p>No documents found.</p>
                        </div>
                    )}

                    {selectedUser && !loadingDocs && (
                        <div className="space-y-2">
                            {docs.map((doc) => (
                                <div key={doc.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 hover:bg-white hover:border-brand-200 hover:shadow-sm transition-all">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <FileText className="w-4 h-4 text-brand-500" />
                                            <span className="font-medium text-slate-700 text-sm">{doc.filename}</span>
                                        </div>
                                        <span className={cn(
                                            "text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border",
                                            doc.processing_status === "complete"
                                                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                                                : "bg-amber-50 text-amber-600 border-amber-200"
                                        )}>
                                            {doc.processing_status || "processing"}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-4 text-xs text-slate-500 mb-2">
                                        <span>{new Date(doc.uploaded_at).toLocaleString()}</span>
                                        <span>#{doc.id}</span>
                                    </div>

                                    {(doc.clause_tags || []).length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {doc.clause_tags.slice(0, 5).map((tag, idx) => (
                                                <span key={idx} className="text-[10px] bg-white text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function Stat({ icon: Icon, label, value, color }) {
    const colorClasses = {
        brand: "bg-brand-50 text-brand-600",
        emerald: "bg-emerald-50 text-emerald-600",
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex items-center gap-3">
            <div className={`p-2.5 rounded-lg ${colorClasses[color] || "bg-slate-100 text-slate-600"}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">{label}</p>
                <p className="text-xl font-bold text-slate-800">{value ?? "-"}</p>
            </div>
        </div>
    );
}
