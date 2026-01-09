import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PenTool, Download, Copy, RefreshCw, FileText } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { cn } from "../../utils/cn";

const DEFAULT_FIELDS = {
    nda: ["party_a", "party_b", "purpose", "effective_date", "term"],
    agreement: ["party_a", "party_b", "subject", "effective_date", "payment_terms"],
    notice: ["sender", "recipient", "subject", "deadline"],
    policy: ["company", "scope", "contact_email"],
};

export default function DraftGenerator() {
    const { api } = useAuth();
    const [docType, setDocType] = useState("nda");
    const [vars, setVars] = useState({});
    const [draft, setDraft] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const fields = DEFAULT_FIELDS[docType] || [];

    const onChangeField = (key, value) => {
        setVars((v) => ({ ...v, [key]: value }));
    };

    const onGenerate = async (e) => {
        e.preventDefault();
        setError("");
        setDraft("");
        setLoading(true);
        try {
            const { draft: text } = await api.generateDraft(docType, vars);
            setDraft(text || "");
        } catch (err) {
            setError(err.message || "Failed to generate draft");
        } finally {
            setLoading(false);
        }
    };

    const download = () => {
        const blob = new Blob([draft], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${docType}-draft.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(draft);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="glass-card p-6 space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                <div className="p-2 bg-indigo-500/20 rounded-lg">
                    <PenTool className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                    <h2 className="text-lg font-semibold text-slate-100">AI Draft Generator</h2>
                    <p className="text-xs text-slate-400">Instantly create standard legal documents</p>
                </div>
            </div>

            <form onSubmit={onGenerate} className="space-y-4">
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Document Type</label>
                    <div className="relative">
                        <select
                            value={docType}
                            onChange={(e) => {
                                setDocType(e.target.value);
                                setVars({});
                            }}
                            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 outline-none focus:border-indigo-500/50 appearance-none cursor-pointer"
                        >
                            <option value="nda">Non-Disclosure Agreement (NDA)</option>
                            <option value="agreement">Service Agreement</option>
                            <option value="notice">Official Notice</option>
                            <option value="policy">Privacy Policy</option>
                        </select>
                        <FileText className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                    {fields.map((field) => (
                        <div key={field} className="space-y-1">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide ml-1">
                                {field.replace(/_/g, " ")}
                            </label>
                            <input
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all"
                                value={vars[field] || ""}
                                onChange={(e) => onChangeField(field, e.target.value)}
                                placeholder={`Enter ${field.replace(/_/g, " ")}`}
                            />
                        </div>
                    ))}
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <RefreshCw className="w-4 h-4 animate-spin" /> Generating...
                            </>
                        ) : (
                            <>
                                <PenTool className="w-4 h-4" /> Generate Draft
                            </>
                        )}
                    </button>
                </div>
            </form>

            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3"
                    >
                        {error}
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {draft && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-3 pt-4 border-t border-white/5"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-slate-300">Generated Draft</h3>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={copyToClipboard}
                                    className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-indigo-300 transition-colors"
                                    title="Copy to clipboard"
                                >
                                    {copied ? <span className="text-xs text-green-400 font-medium">Copied!</span> : <Copy className="w-4 h-4" />}
                                </button>
                                <button
                                    onClick={download}
                                    className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-indigo-300 transition-colors"
                                    title="Download Text"
                                >
                                    <Download className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800 shadow-inner max-h-96 overflow-y-auto custom-scrollbar">
                            <pre className="whitespace-pre-wrap text-sm text-slate-300 font-mono leading-relaxed">
                                {draft}
                            </pre>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
