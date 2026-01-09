import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import {
    Download, Sparkles, MessageSquare, FileText,
    ArrowLeft, LayoutTemplate,
    Users, BookOpen, Scale
} from "lucide-react";
import ChatWindow from "../components/Chat/ChatWindow.jsx";
import SummaryPanel from "../components/Dashboard/SummaryPanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { cn } from "../utils/cn";

export default function DocumentView() {
    const { id } = useParams();
    const { api } = useAuth();
    const [activeTab, setActiveTab] = useState("explanation");
    const [meta, setMeta] = useState(null);
    const [loading, setLoading] = useState(true);

    // Explanation specific state
    const [simplifying, setSimplifying] = useState(false);
    const [simplifiedText, setSimplifiedText] = useState("");

    useEffect(() => {
        (async () => {
            try {
                const data = await api.fetchDocument(id);
                setMeta(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        })();
    }, [api, id]);

    const handleSimplify = async () => {
        if (simplifying) return;
        setSimplifying(true);
        setSimplifiedText("");
        try {
            await api.streamChat(id, "Explain this document in simple language for a non-lawyer. Identify the main purpose and any immediate actions needed.", (chunk) => {
                setSimplifiedText((prev) => prev + chunk);
            });
        } catch (err) {
            setSimplifiedText("Error: " + err.message);
        } finally {
            setSimplifying(false);
        }
    };

    const handleDownload = async () => {
        try {
            const { url } = await api.presignDownload(id);
            window.open(url, "_blank");
        } catch (err) {
            alert("Download failed: " + err.message);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading document...</div>;

    return (
        <div className="flex flex-col min-h-[calc(100vh-5rem)]">

            {/* Back Header */}
            <div className="bg-white border-b border-slate-200 py-4 px-4 lg:px-8">
                <div className="max-w-6xl mx-auto flex items-center gap-4">
                    <Link to="/" className="text-slate-500 hover:text-brand-600 transition-colors flex items-center gap-2 text-sm font-medium">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Dashboard
                    </Link>
                    <div className="h-4 w-px bg-slate-200" />
                    <h1 className="text-lg font-semibold text-slate-900 truncate">
                        {meta?.filename || "Document"}
                    </h1>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="flex-1 max-w-6xl mx-auto w-full p-4 lg:p-8 grid lg:grid-cols-[260px_1fr] gap-8 items-start">

                {/* Left Menu - Fixed Width ~260px */}
                <div className="space-y-1">
                    <SidebarTab
                        icon={LayoutTemplate}
                        label="Explanation"
                        active={activeTab === "explanation"}
                        onClick={() => setActiveTab("explanation")}
                    />
                    <SidebarTab
                        icon={FileText}
                        label="Document Summary"
                        active={activeTab === "summary"}
                        onClick={() => setActiveTab("summary")}
                    />
                    <SidebarTab
                        icon={MessageSquare}
                        label="Chat (Ask Question)"
                        active={activeTab === "chat"}
                        onClick={() => setActiveTab("chat")}
                    />

                    <div className="pt-4 mt-4 border-t border-slate-200">
                        <button
                            onClick={handleDownload}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all text-left text-slate-600 hover:bg-slate-50 hover:text-brand-600"
                        >
                            <Download className="w-5 h-5" />
                            <span>Download Explanation</span>
                        </button>
                    </div>
                </div>

                {/* Right Content Area */}
                <div className="min-w-0">

                    {/* Explanation View */}
                    {activeTab === "explanation" && (
                        <div className="space-y-6 animate-in fade-in duration-300">
                            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8">
                                <h2 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">
                                    Simplified Explanation
                                </h2>

                                {simplifiedText ? (
                                    <div className="text-slate-700 leading-relaxed text-base space-y-4">
                                        {simplifiedText.split('\n').map((line, i) => (
                                            <p key={i}>{line}</p>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center py-10 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                                        <Sparkles className="w-8 h-8 text-brand-500 mb-3" />
                                        <p className="text-slate-600 mb-4">Get a simple breakdown of this document.</p>
                                        <button
                                            onClick={handleSimplify}
                                            className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors shadow-sm"
                                        >
                                            Generate Explanation
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Key Clauses Section */}
                            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8">
                                <h2 className="text-lg font-bold text-slate-900 mb-6">Key Clauses & Risks</h2>
                                <div className="space-y-4">
                                    {/* Parties */}
                                    <ClauseCard
                                        title="Parties Involved"
                                        icon={Users}
                                        iconColor="text-blue-600"
                                        content={meta?.clause_tags?.parties}
                                        fallback="Parties not explicitly identified."
                                    />
                                    {/* Confidentiality */}
                                    <ClauseCard
                                        title="Confidential Information"
                                        icon={FileText}
                                        iconColor="text-amber-600"
                                        content={meta?.clause_tags?.confidentiality}
                                        fallback="No specific definition of confidential information found."
                                    />
                                    {/* Term */}
                                    <ClauseCard
                                        title="Duration / Period"
                                        icon={BookOpen}
                                        iconColor="text-emerald-600"
                                        content={meta?.clause_tags?.dates}
                                        fallback="No specific duration mentioned."
                                    />
                                    {/* Breach */}
                                    <ClauseCard
                                        title="Consequences of Breach"
                                        icon={Scale}
                                        iconColor="text-red-600"
                                        content={meta?.clause_tags?.termination}
                                        fallback="Standard legal remedies apply."
                                    />

                                    {/* Risky Terms */}
                                    {meta?.clause_tags?.risky_terms && meta.clause_tags.risky_terms.length > 0 && (
                                        <div className="mt-6 p-4 bg-red-50/50 border border-red-100 rounded-lg">
                                            <h3 className="text-sm font-bold text-red-800 mb-3 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-red-600" />
                                                Identified Risks
                                            </h3>
                                            <ul className="space-y-2">
                                                {meta.clause_tags.risky_terms.map((risk, i) => (
                                                    <li key={i} className="text-sm text-slate-800 flex gap-2">
                                                        <span className="text-red-400">•</span>
                                                        {risk}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Summary View */}
                    {activeTab === "summary" && (
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-300">
                            <div className="p-6 border-b border-slate-100">
                                <h2 className="text-xl font-bold text-slate-900">Detailed Summary</h2>
                            </div>
                            <div className="p-0">
                                <SummaryPanel docId={id} />
                            </div>
                        </div>
                    )}

                    {/* Chat View */}
                    {activeTab === "chat" && (
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-[600px] flex flex-col animate-in fade-in duration-300">
                            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                                <MessageSquare className="w-5 h-5 text-brand-600" />
                                <h2 className="font-semibold text-slate-900">Document Assistant</h2>
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <ChatWindow docId={id} />
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}

function SidebarTab({ icon: Icon, label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all text-left",
                active
                    ? "bg-brand-50 text-brand-900 ring-1 ring-brand-200 shadow-sm"
                    : "text-slate-600 hover:bg-slate-50 hover:text-brand-600"
            )}
        >
            <Icon className={cn("w-5 h-5", active ? "text-brand-600" : "text-slate-400")} />
            <span className={active ? "font-semibold" : ""}>{label}</span>
        </button>
    );
}

function ClauseCard({ title, icon: Icon, iconColor, content, fallback }) {
    return (
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-2 mb-2">
                <Icon className={cn("w-4 h-4", iconColor)} />
                <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
                {content || fallback}
            </p>
        </div>
    );
}

