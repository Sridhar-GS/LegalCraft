import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FileText, Calendar, Clock, ArrowRight, File, MoreVertical, Trash2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { cn } from "../../utils/cn";

export default function DocumentList({ searchQuery = "", refresh = 0 }) {
    const { api } = useAuth();
    const [docs, setDocs] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const fetchDocs = async () => {
        try {
            const data = await api.fetchDocuments();
            setDocs(data || []);
        } catch (err) {
            setError(err.message || "Failed to load documents");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocs();
        const handleUpload = () => fetchDocs();
        window.addEventListener("document-uploaded", handleUpload);
        return () => window.removeEventListener("document-uploaded", handleUpload);
    }, [api, refresh]);

    // Delete handler
    const handleDelete = async (e, id) => {
        e.preventDefault();
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this document?")) return;
        try {
            await api.deleteDocument(id);
            setDocs(prev => prev.filter(d => d.id !== id));
        } catch (err) {
            alert("Failed to delete: " + err.message);
        }
    };

    // Filter docs
    const filteredDocs = docs.filter(doc =>
        doc.filename.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) return <TableSkeleton />;

    if (error) return <div className="p-4 bg-red-50 text-red-600 rounded-lg">{error}</div>;

    if (docs.length === 0) {
        return (
            <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-200">
                <div className="w-16 h-16 mx-auto bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <FileText className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-medium text-slate-900">No documents yet</h3>
                <p className="text-slate-500 text-sm mt-1">Upload a contract to get started.</p>
            </div>
        );
    }

    return (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-700">Name</th>
                            <th className="px-6 py-4 font-semibold text-slate-700">Type</th>
                            <th className="px-6 py-4 font-semibold text-slate-700">Uploaded</th>
                            <th className="px-6 py-4 font-semibold text-slate-700">Status</th>
                            <th className="px-6 py-4 font-semibold text-slate-700 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredDocs.map((doc) => {
                            const isPdf = doc.filename.toLowerCase().endsWith('.pdf');
                            const isDoc = doc.filename.toLowerCase().includes('.doc');
                            // Icon Logic
                            const IconClass = isPdf ? "text-red-500" : isDoc ? "text-blue-500" : "text-emerald-500";
                            const IconBg = isPdf ? "bg-red-50" : isDoc ? "bg-blue-50" : "bg-emerald-50";

                            return (
                                <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={cn("p-2 rounded-lg", IconBg, IconClass)}>
                                                <FileText className="w-5 h-5" />
                                            </div>
                                            <span className="font-medium text-slate-700">{doc.filename}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="uppercase text-xs font-bold text-slate-500">
                                            {doc.file_type?.replace('.', '') || 'PDF'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">
                                        {new Date(doc.uploaded_at).toLocaleDateString(undefined, {
                                            month: 'long', day: 'numeric', year: 'numeric'
                                        })}
                                    </td>
                                    <td className="px-6 py-4">
                                        {doc.processing_status === 'complete' ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-100/50 text-emerald-700">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                Ready
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-100/50 text-amber-700">
                                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                                Processing
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                to={`/documents/${doc.id}`}
                                                className="inline-flex items-center gap-2 px-4 py-1.5 rounded border border-brand-200 text-brand-700 bg-white hover:bg-brand-50 transition-all font-medium text-sm"
                                            >
                                                <File className="w-4 h-4" />
                                                Open
                                            </Link>
                                            <button
                                                onClick={(e) => handleDelete(e, doc.id)}
                                                className="p-1.5 border border-red-200 text-red-600 bg-white hover:bg-red-50 rounded transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {filteredDocs.length === 0 && searchQuery && (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                                    No documents found matching "{searchQuery}"
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {/* Exact Pagination Match */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between text-sm text-slate-500">
                <span>Showing 1 to {filteredDocs.length} of {filteredDocs.length} entries</span>
                <div className="flex items-center gap-2">
                    <button disabled className="px-3 py-1 text-slate-400 hover:text-slate-600 disabled:opacity-50">Previous</button>
                    <button className="w-8 h-8 flex items-center justify-center bg-brand-600 text-white rounded font-medium text-sm shadow-sm hover:bg-brand-700">1</button>
                    <button disabled className="px-3 py-1 text-slate-400 hover:text-slate-600 disabled:opacity-50">Next</button>
                </div>
            </div>
        </div>
    );
}

function TableSkeleton() {
    return (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden animate-pulse">
            <div className="h-12 bg-slate-50 border-b border-slate-200" />
            {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-16 border-b border-slate-100 bg-white" />
            ))}
        </div>
    );
}

