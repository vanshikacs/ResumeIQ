import { useCallback, useRef, useState } from "react";
import { Upload, FileText, X, Sparkles, BadgeCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function UploadZone({ onFile, disabled }) {
    const [drag, setDrag] = useState(false);
    const [file, setFile] = useState(null);
    const inputRef = useRef(null);

    const pick = useCallback(
        (f) => {
            if (!f) return;
            if (!f.name.toLowerCase().endsWith(".pdf")) {
                alert("Please upload a PDF file.");
                return;
            }
            setFile(f);
            onFile?.(f);
        },
        [onFile],
    );

    const onDrop = (e) => {
        e.preventDefault();
        setDrag(false);
        pick(e.dataTransfer.files?.[0]);
    };

    return (
        <div className="w-full">
            <div
                data-testid="upload-resume-dropzone"
                onDragOver={(e) => {
                    e.preventDefault();
                    setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={onDrop}
                onClick={() => !disabled && inputRef.current?.click()}
                className={`dropzone ${drag ? "active" : ""} cursor-pointer px-6 md:px-10 py-12 md:py-16 text-center ${
                    disabled ? "opacity-60 pointer-events-none" : ""
                }`}
            >
                <div className="scan-line" />

                <input
                    ref={inputRef}
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    data-testid="upload-file-input"
                    onChange={(e) => pick(e.target.files?.[0])}
                />

                {!file ? (
                    <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative z-10"
                    >
                        <div className="mx-auto w-20 h-20 rounded-[28px] gradient-ai flex items-center justify-center mb-6 shadow-[0_24px_50px_rgba(124,58,237,0.28)] ring-1 ring-white/40">
                            <Upload className="h-8 w-8 text-white" strokeWidth={1.7} />
                        </div>
                        <div className="font-display text-2xl md:text-4xl font-semibold tracking-tight text-slate-900 max-w-xl mx-auto">
                            Drop your resume PDF here
                        </div>
                        <div className="text-slate-500 mt-3 text-sm md:text-base max-w-lg mx-auto leading-relaxed">
                            or click to browse. The app extracts text, scores ATS fit,
                            predicts the role, and generates AI feedback in one flow.
                        </div>
                        <div className="mt-6 flex flex-wrap justify-center gap-2">
                            <span className="badge-pill text-cyan-700 border-cyan-500/20 bg-cyan-500/10">
                                <BadgeCheck className="h-3.5 w-3.5" /> PDF only
                            </span>
                            <span className="badge-pill text-violet-700 border-violet-500/20 bg-violet-500/10">
                                <Sparkles className="h-3.5 w-3.5" /> AI + ML review
                            </span>
                        </div>
                    </motion.div>
                ) : (
                    <div className="relative z-10 max-w-xl mx-auto">
                        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                            <div className="h-16 w-16 rounded-[22px] bg-white shadow-[0_18px_36px_rgba(15,23,42,0.12)] flex items-center justify-center border border-slate-100">
                                <FileText className="h-8 w-8 text-violet-600" />
                            </div>
                            <div className="text-center md:text-left">
                                <div
                                    className="font-display text-2xl font-semibold text-slate-900"
                                    data-testid="uploaded-file-name"
                                >
                                    {file.name}
                                </div>
                                <div className="text-sm text-slate-500 mt-1">
                                    {(file.size / 1024).toFixed(1)} KB · ready for premium analysis
                                </div>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setFile(null);
                                    onFile?.(null);
                                }}
                                className="ml-0 md:ml-4 h-10 w-10 rounded-full bg-white/90 border border-slate-200 flex items-center justify-center shadow-sm hover:shadow-md"
                                data-testid="clear-file-btn"
                            >
                                <X className="h-4 w-4 text-slate-500" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
