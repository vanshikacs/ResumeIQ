import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FileText, Trash2, ArrowUpRight, Inbox, Loader2, Clock3, Sparkles } from "lucide-react";
import { fetchHistory, deleteResume } from "../api/client";

export default function History() {
    const [items, setItems] = useState(null);
    const [error, setError] = useState("");

    const load = async () => {
        try {
            setItems(await fetchHistory());
        } catch (e) {
            setError(String(e));
        }
    };

    useEffect(() => {
        load();
    }, []);

    const remove = async (id) => {
        if (!window.confirm("Delete this analysis? This cannot be undone.")) return;
        await deleteResume(id);
        load();
    };

    return (
        <div
            data-testid="history-page"
            className="max-w-7xl mx-auto px-6 md:px-8 py-12 md:py-16 relative z-10"
        >
            <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="max-w-3xl">
                    <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/15 bg-white/80 px-3.5 py-2 text-xs text-slate-600 shadow-sm backdrop-blur-xl font-mono-data tracking-[0.18em] uppercase">
                        <Clock3 className="h-3.5 w-3.5 text-violet-600" /> Resume history
                    </div>
                    <h1 className="font-display text-4xl md:text-5xl lg:text-[58px] font-semibold tracking-tighter mt-5 text-slate-950 leading-[0.96]">
                        Every analysis, neatly archived.
                    </h1>
                    <p className="text-slate-600 mt-4 max-w-2xl text-base md:text-lg leading-relaxed">
                        Reopen older reports, compare changes, or remove entries when you want a clean slate.
                    </p>
                </div>
                <Link
                    to="/upload"
                    data-testid="history-analyze-cta"
                    className="btn-ai inline-flex items-center gap-2"
                >
                    <Sparkles className="h-4 w-4" /> New analysis
                </Link>
            </div>

            {items === null && !error ? (
                <div className="mt-16 report-card p-12 flex justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
                </div>
            ) : error ? (
                <div className="mt-16 report-card p-6 text-red-700">{error}</div>
            ) : items.length === 0 ? (
                <div className="mt-16 report-card p-12 text-center">
                    <Inbox className="mx-auto h-10 w-10 text-slate-400" />
                    <div className="font-display text-xl mt-4 text-slate-950">No resumes yet</div>
                    <p className="text-slate-500 mt-2">
                        Upload your first resume to see it here.
                    </p>
                </div>
            ) : (
                <div className="mt-10 grid grid-cols-1 gap-4" data-testid="history-list">
                    {items.map((it, i) => (
                        <motion.div
                            key={it.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.04 }}
                            className="report-card p-5 md:p-6 flex flex-col lg:flex-row lg:items-center gap-4 floating-card"
                        >
                            <div className="flex-1 min-w-[220px]">
                                <div className="font-display text-lg text-slate-950 truncate">
                                    {it.filename}
                                </div>
                                <div className="text-xs text-slate-500 font-mono-data mt-1 tracking-[0.18em] uppercase">
                                    {new Date(it.created_at).toLocaleString()} ·{" "}
                                    {it.job_role}
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 lg:gap-6">
                                <Metric
                                    label="ATS"
                                    value={it.ats_score}
                                    tone={
                                        it.ats_score >= 71
                                            ? "text-emerald-400"
                                            : it.ats_score >= 41
                                              ? "text-amber-400"
                                              : "text-red-400"
                                    }
                                />
                                <Metric
                                    label="Match"
                                    value={`${Math.round(it.skill_match)}%`}
                                    tone="text-cyan-300"
                                />
                                <Metric
                                    label="Quality"
                                    value={it.quality}
                                    tone="text-white text-sm"
                                />
                                <Link
                                    to={`/dashboard/${it.id}`}
                                    data-testid={`history-open-${i}`}
                                    className="btn-outline text-sm inline-flex items-center gap-1"
                                >
                                    Open <ArrowUpRight className="h-3 w-3" />
                                </Link>
                                <button
                                    onClick={() => remove(it.id)}
                                    data-testid={`history-delete-${i}`}
                                    className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-500/10"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}

function Metric({ label, value, tone = "text-white" }) {
    return (
        <div className="text-right min-w-[72px]">
            <div className="overline">{label}</div>
            <div className={`font-mono-data ${tone}`}>{value}</div>
        </div>
    );
}
