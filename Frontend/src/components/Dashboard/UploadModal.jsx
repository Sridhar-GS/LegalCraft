import { X } from "lucide-react";
import DocumentUpload from "./DocumentUpload.jsx";

export default function UploadModal({ isOpen, onClose }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />
            <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden scale-100 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <h2 className="text-lg font-semibold text-slate-900">Upload Document</h2>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="p-6">
                    <DocumentUpload onUploaded={() => {
                        // Dispatch global event to refresh lists
                        window.dispatchEvent(new Event("document-uploaded"));
                        onClose();
                    }} />
                </div>
            </div>
        </div>
    );
}
