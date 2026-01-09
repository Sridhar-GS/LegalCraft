import { useState } from "react";
import { Search, Plus } from "lucide-react";
import DocumentList from "../components/Dashboard/DocumentList.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard({ onUpload }) {
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState("");

    return (
        <div className="space-y-8 max-w-6xl mx-auto pb-12">

            {/* Top Welcome Section */}
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Welcome to LegalCraft</h1>
                    <p className="text-slate-500 mt-2 text-lg">Upload and analyze legal documents with AI-powered insights.</p>
                </div>
                <button
                    onClick={onUpload}
                    className="shrink-0 bg-brand-600 hover:bg-brand-700 text-white px-6 py-3 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 active:scale-95 flex items-center gap-2"
                >
                    <Plus className="w-5 h-5" />
                    Upload New Document
                </button>
            </div>

            {/* Main Content: My Documents */}
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h2 className="text-xl font-bold text-slate-900">My Documents</h2>

                    <div className="relative w-full md:w-96">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-slate-400" />
                        </div>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 sm:text-sm transition-shadow shadow-sm"
                            placeholder="Search documents..."
                        />
                    </div>
                </div>

                <DocumentList searchQuery={searchQuery} />
            </div>

            {/* Footer */}
            <div className="pt-8 text-slate-400 text-sm font-medium">
                © 2024 LegalCraft
            </div>
        </div>
    );
}
