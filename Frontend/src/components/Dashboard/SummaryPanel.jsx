import { useEffect, useState } from "react";
import { FileText, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

export default function SummaryPanel({ docId }) {
    const { api } = useAuth();
    const [summary, setSummary] = useState("");
    const [status, setStatus] = useState("processing");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        let timer;

        const load = async () => {
            try {
                const stat = await api.fetchDocumentStatus(docId);
                if (!active) return;
                const nextStatus = stat.status || "processing";
                setStatus(nextStatus);

                if (nextStatus === "complete") {
                    const data = await api.fetchSummary(docId);
                    if (!active) return;
                    setSummary(data.summary || "");
                    setLoading(false);
                    return;
                }
                timer = setTimeout(load, 3000);
                setLoading(false);
            } catch (err) {
                if (active) setError(err.message || "Failed to load summary");
                setLoading(false);
            }
        };

        load();
        return () => {
            active = false;
            if (timer) clearTimeout(timer);
        };
    }, [api, docId]);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full min-h-[300px]">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                <FileText className="w-5 h-5 text-[#7c77c9]" />
                <h2 className="text-lg font-semibold text-slate-800">Document Summary</h2>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {error && (
                    <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                )}

                {loading && !error && <SkeletonLines />}

                {!error && !loading && summary && (
                    <div className="prose prose-sm max-w-none text-slate-600 leading-relaxed">
                        <p className="whitespace-pre-wrap">{summary}</p>
                    </div>
                )}

                {!error && !loading && !summary && status === "processing" && (
                    <div className="flex flex-col items-center justify-center h-48 gap-3 text-slate-400 opacity-70">
                        <Loader2 className="w-8 h-8 animate-spin text-[#7c77c9]" />
                        <p className="text-sm font-medium text-slate-600">Analyzing document...</p>
                    </div>
                )}
                {!error && !loading && !summary && status !== "processing" && (
                    <p className="text-sm text-slate-500 italic bg-slate-50 p-3 rounded-lg text-center">No summary available.</p>
                )}
            </div>
        </div>
    );
}

function SkeletonLines() {
    return (
        <div className="space-y-4 animate-pulse">
            <div className="h-4 bg-slate-100 rounded w-3/4" />
            <div className="h-4 bg-slate-100 rounded w-full" />
            <div className="h-4 bg-slate-100 rounded w-5/6" />
            <div className="h-4 bg-slate-100 rounded w-full" />
            <div className="h-4 bg-slate-100 rounded w-2/3" />
        </div>
    );
}
