import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, Sparkles, Cpu, Brain, FileText, ArrowRight } from "lucide-react";
import UploadZone from "../components/UploadZone";
import { analyzeResume } from "../api/client";

const STEPS = [
    { icon: FileText, label: "Extracting resume text" },
    { icon: Cpu, label: "Running ATS + role models" },
    { icon: Brain, label: "Generating AI insights" },
    { icon: Sparkles, label: "Designing your dashboard" },
];

export default function UploadPage() {
    const nav = useNavigate();
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [stepIdx, setStepIdx] = useState(0);

    const start = async () => {
        if (!file) return;
        setLoading(true);
        setError("");
        setStepIdx(0);
        const interval = setInterval(() => {
            setStepIdx((i) => Math.min(i + 1, STEPS.length - 1));
        }, 900);
        try {
            const res = await analyzeResume(file);
            nav(`/dashboard/${res.id}`);
        } catch (e) {
            console.error(e);
            setError(
                e?.response?.data?.detail ||
                    "Something went wrong analyzing this resume.",
            );
            setLoading(false);
        } finally {
            clearInterval(interval);
        }
    };

    return (
        <div
            data-testid="upload-page"
            className="max-w-6xl mx-auto px-6 md:px-8 py-12 md:py-16 relative z-10"
        >
            <div className="text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/15 bg-white/80 px-3.5 py-2 text-xs text-slate-600 shadow-sm backdrop-blur-xl font-mono-data tracking-[0.2em] uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 animate-pulse" />
                    Step 1 · Upload
                </div>
                <h1 className="font-display text-4xl md:text-5xl lg:text-[58px] font-semibold tracking-tighter mt-5 text-slate-950 leading-[0.98]">
                    Drop your resume. We&apos;ll craft the report.
                </h1>
                <p className="text-slate-600 mt-4 max-w-2xl mx-auto text-base md:text-lg leading-relaxed">
                    The pipeline extracts text, scores ATS fit, predicts the role,
                    and generates a recruiter-ready AI review in one elegant flow.
                </p>
            </div>

            <div className="mt-12 lg:mt-14">
                <UploadZone onFile={setFile} disabled={loading} />
            </div>

            <div className="mt-8 flex flex-col items-center gap-4">
                <button
                    onClick={start}
                    disabled={!file || loading}
                    data-testid="analyze-resume-btn"
                    className={`btn-ai inline-flex items-center gap-2 ${
                        !file || loading ? "opacity-60 cursor-not-allowed" : ""
                    }`}
                >
                    {loading ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" /> Analyzing…
                        </>
                    ) : (
                        <>
                            <Sparkles className="h-4 w-4" /> Analyze Resume
                        </>
                    )}
                </button>

                {error && (
                    <div
                        data-testid="upload-error"
                        className="text-sm text-red-400 max-w-md text-center"
                    >
                        {error}
                    </div>
                )}
            </div>

            {loading && (
                <div
                    data-testid="processing-steps"
                    className="mt-12 max-w-2xl mx-auto space-y-3"
                >
                    <div className="premium-panel p-5 mb-4">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <div className="overline text-violet-600">Processing</div>
                                <div className="font-display text-xl text-slate-950 mt-2">
                                    Building a premium dashboard
                                </div>
                            </div>
                            <div className="badge-pill text-violet-700 border-violet-500/15 bg-violet-500/10">
                                Almost there
                            </div>
                        </div>
                        <div className="mt-4 h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full w-3/4 rounded-full glow-line" />
                        </div>
                    </div>
                    {STEPS.map((s, i) => {
                        const active = i === stepIdx;
                        const done = i < stepIdx;
                        const Icon = s.icon;
                        return (
                            <motion.div
                                key={s.label}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className={`flex items-center gap-4 px-4 py-4 rounded-2xl border transition ${
                                    active
                                        ? "border-violet-500/25 bg-violet-500/8 shadow-[0_16px_40px_rgba(124,58,237,0.08)]"
                                        : done
                                          ? "border-cyan-500/20 bg-cyan-500/6"
                                          : "border-white/5"
                                }`}
                            >
                                <div
                                    className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                                        active
                                            ? "bg-violet-500/15 text-violet-600"
                                            : done
                                              ? "bg-cyan-500/15 text-cyan-600"
                                              : "bg-white/70 text-slate-400"
                                    }`}
                                >
                                    {active ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Icon className="h-4 w-4" />
                                    )}
                                </div>
                                <div
                                    className={`text-sm ${
                                        active ? "text-slate-950" : "text-slate-500"
                                    }`}
                                >
                                    {s.label}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {!loading && file && (
                <div className="mt-8 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
                    <ArrowRight className="h-4 w-4" /> Ready to analyze the selected PDF
                </div>
            )}
        </div>
    );
}
