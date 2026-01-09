import { useState, useRef } from "react";
import { UploadCloud, File, X, CheckCircle, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { cn } from "../../utils/cn";

export default function DocumentUpload({ onUploaded }) {
    const { api } = useAuth();
    const [file, setFile] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const inputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndSetFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            validateAndSetFile(e.target.files[0]);
        }
    };

    const validateAndSetFile = (selectedFile) => {
        setError("");
        setSuccess(false);
        if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
            setError("File is too large (max 10MB).");
            return;
        }
        setFile(selectedFile);
    };

    const uploadFile = async () => {
        if (!file || uploading) return;
        setUploading(true);
        setError("");

        const progressInterval = setInterval(() => {
            setProgress((prev) => Math.min(prev + 10, 90));
        }, 300);

        try {
            const presign = await api.presignUpload(file.name, file.type);
            const form = new FormData();
            Object.entries(presign.presigned.fields || {}).forEach(([k, v]) => form.append(k, v));
            form.append("file", file);

            const uploadResp = await fetch(presign.presigned.url, { method: "POST", body: form });
            if (!uploadResp.ok) throw new Error("Storage upload failed. Check CORS?");

            await api.processPresigned(presign.key, file.name);

            clearInterval(progressInterval);
            setProgress(100);
            setSuccess(true);
            setFile(null);
            setTimeout(() => {
                setSuccess(false);
                setProgress(0);
                if (onUploaded) onUploaded();
            }, 1000);

        } catch (err) {
            clearInterval(progressInterval);
            setError(err.message || "Upload failed");
            setProgress(0);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="w-full">
            {/* Drag Zone */}
            {!file && !success && (
                <div
                    className={cn(
                        "relative group cursor-pointer flex flex-col items-center justify-center w-full h-48 rounded-xl border-2 border-dashed transition-all duration-200 bg-slate-50",
                        dragActive ? "border-indigo-500 bg-indigo-50" : "border-slate-300 hover:border-indigo-400 hover:bg-slate-100"
                    )}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current?.click()}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        accept=".pdf,.doc,.docx,.txt"
                        className="hidden"
                        onChange={handleChange}
                    />
                    <div className="p-3 bg-white rounded-full shadow-sm text-slate-400 group-hover:text-indigo-500 transition-colors">
                        <UploadCloud className="w-8 h-8" />
                    </div>
                    <p className="mt-3 text-sm text-slate-700 font-medium">Click to upload or drag & drop</p>
                    <p className="mt-1 text-xs text-slate-500">PDF, DOCX, or TXT (max 10MB)</p>
                </div>
            )}

            {/* File Selected / Uploading State */}
            {file && !success && (
                <div className="bg-white border boundary-slate-200 rounded-xl p-4 flex items-center gap-4 shadow-sm">
                    <div className="p-3 bg-indigo-50 rounded-lg">
                        <File className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
                        <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        {uploading && (
                            <div className="mt-2 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-indigo-600 transition-all duration-300 ease-out"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        {uploading ? (
                            <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
                        ) : (
                            <>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                    className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={uploadFile}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm font-semibold text-white transition shadow-sm"
                                >
                                    Upload
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Success State */}
            {success && (
                <div className="bg-green-50 border border-green-100 rounded-xl p-6 flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-3">
                        <CheckCircle className="w-6 h-6" />
                    </div>
                    <p className="text-green-700 font-medium">Upload Complete!</p>
                </div>
            )}

            {error && <p className="mt-3 text-sm text-red-500 text-center">{error}</p>}
        </div>
    );
}
