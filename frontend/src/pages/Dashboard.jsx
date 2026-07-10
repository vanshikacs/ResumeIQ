import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
    Download,
    Sparkles,
    Cpu,
    Brain,
    CheckCircle2,
    AlertTriangle,
    Target,
    BookOpen,
    Loader2,
    ArrowLeft,
    FileText,
    Quote,
    ChevronDown,
} from "lucide-react";
import { fetchResume, reportUrl } from "../api/client";
import ATSGauge from "../components/ATSGauge";
import { SkillRadar, RoleProbBar } from "../components/SkillCharts";

const fade = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.42 },
};

export default function Dashboard() {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let alive = true;
        setError("");
        setData(null);

        fetchResume(id)
            .then((response) => {
                if (alive) setData(response);
            })
            .catch((e) => {
                if (alive) setError(String(e));
            });

        return () => {
            alive = false;
        };
    }, [id]);

    if (error) {
        return (
            <div className="max-w-3xl mx-auto px-6 py-24 text-center relative z-10">
                <div className="report-card p-10">
                    <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 mx-auto">
                        <AlertTriangle className="h-6 w-6" />
                    </div>
                    <div className="font-display text-3xl text-slate-950 mt-5">Report unavailable</div>
                    <div className="text-slate-600 mt-3" data-testid="dashboard-error">
                        {error}
                    </div>
                    <Link to="/upload" className="btn-outline mt-8 inline-flex">
                        Try again
                    </Link>
                </div>
            </div>
        );
    }

    if (!data) {
        return <DashboardSkeleton />;
    }

    const { ml, ai, filename } = data;

    return (
        <div
            data-testid="dashboard-page"
            className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-14 relative z-10"
        >
            <motion.div {...fade} className="flex flex-wrap items-start justify-between gap-6">
                <div className="max-w-3xl">
                    <div className="flex items-center gap-2 text-slate-500 text-sm font-mono-data tracking-[0.18em] uppercase">
                        <Link to="/history" className="inline-flex items-center gap-1 hover:text-slate-900">
                            <ArrowLeft className="h-4 w-4" /> History
                        </Link>
                        <span className="opacity-40">•</span>
                        <span className="truncate max-w-[22rem]">{filename}</span>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-violet-500/15 bg-white/80 px-3.5 py-2 text-xs text-slate-600 shadow-sm backdrop-blur-xl font-mono-data tracking-[0.18em] uppercase">
                        <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 animate-pulse" />
                        Premium report
                    </div>
                    <h1 className="font-display text-4xl md:text-5xl lg:text-[58px] font-semibold tracking-tighter mt-5 text-slate-950 leading-[0.96] max-w-4xl">
                        Your resume analysis, presented like an Apple-grade report.
                    </h1>
                    <p className="mt-5 text-slate-600 max-w-2xl text-base md:text-lg leading-relaxed">
                        ATS score, skill alignment, role confidence, and AI guidance are
                        arranged for quick scanning by recruiters, judges, and portfolio reviewers.
                    </p>
                </div>
                <a
                    href={reportUrl(id)}
                    target="_blank"
                    rel="noreferrer"
                    data-testid="download-report-btn"
                    className="btn-ai inline-flex items-center gap-2"
                >
                    <Download className="h-4 w-4" /> Download PDF Report
                </a>
            </motion.div>

            <motion.div {...fade} className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
                <MetricHero label="ATS score" value={`${ml.ats_score}`} tone="text-violet-700" />
                <MetricHero label="Predicted role" value={ml.job_role} tone="text-slate-950" />
                <MetricHero label="Confidence" value={`${Math.round(ml.confidence * 100)}%`} tone="text-cyan-700" />
            </motion.div>

            <motion.div {...fade} className="mt-10">
                <SectionHeader
                    icon={<Cpu className="h-4 w-4" />}
                    tone="ml"
                    title="Machine Learning Intelligence"
                    subtitle="ATS scoring · role prediction · skill matching · similarity"
                />
                <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-4 report-card p-6 floating-card grid-scanlines">
                        <ATSGauge score={ml.ats_score} />
                        <div className="mt-6 grid grid-cols-2 gap-3">
                            <MiniStat
                                label="Quality"
                                value={ml.quality}
                                data-testid="ml-quality"
                                tone={qualityColor(ml.quality)}
                            />
                            <MiniStat
                                label="Confidence"
                                value={`${Math.round(ml.confidence * 100)}%`}
                                data-testid="ml-confidence"
                                tone="text-cyan-700"
                            />
                        </div>
                    </div>

                    <div className="lg:col-span-4 report-card p-6 floating-card grid-scanlines">
                        <div className="overline text-violet-600">Predicted job role</div>
                        <div className="font-display text-3xl md:text-4xl font-semibold mt-3 text-slate-950" data-testid="ml-job-role">
                            {ml.job_role}
                        </div>
                        <div className="mt-2 text-sm text-slate-500">
                            {Math.round(ml.confidence * 100)}% confidence across the model ensemble.
                        </div>
                        <div className="mt-6 space-y-4">
                            <ProgressBar
                                label="Skill Match"
                                value={ml.skill_match_pct}
                                color="#06B6D4"
                                data-testid="ml-skill-match"
                            />
                            <ProgressBar label="Corpus Similarity" value={Math.round(ml.similarity_score * 100)} color="#3B82F6" />
                            <ProgressBar label="Ranking Percentile" value={Math.round(ml.rank_percentile * 100)} color="#8B5CF6" />
                        </div>
                    </div>

                    <div className="lg:col-span-4">
                        <RoleProbBar probs={ml.top_role_probs} />
                    </div>

                    <div className="lg:col-span-7">
                        <SkillsCard skills={ml.skills} />
                    </div>
                    <div className="lg:col-span-5">
                        <SkillRadar skills={ml.skills} />
                    </div>

                    <div className="lg:col-span-12 report-card p-6 floating-card">
                        <div className="overline text-violet-600">Missing / Recommended Skills</div>
                        <div className="font-display text-2xl mt-2 text-slate-950">
                            Close these gaps to improve your ATS score
                        </div>
                        <div data-testid="missing-skills-list" className="mt-4 flex flex-wrap gap-2">
                            {ml.missing_skills?.length ? (
                                ml.missing_skills.map((s) => (
                                    <span key={s} className="chip chip-miss">
                                        {s}
                                    </span>
                                ))
                            ) : (
                                <span className="text-emerald-700 text-sm font-medium">
                                    No critical skill gaps detected.
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>

            <motion.div {...fade} className="mt-14">
                <SectionHeader
                    icon={<Brain className="h-4 w-4" />}
                    tone="ai"
                    title="Gemini AI Insights"
                    subtitle="Executive summary · strengths · weaknesses · roadmap · interview prep"
                />

                {ai.error ? (
                    <div data-testid="ai-error" className="ai-card mt-6 p-6 text-sm text-red-700">
                        {ai.error}
                    </div>
                ) : (
                    <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4">
                        <div className="lg:col-span-7 ai-card p-6 floating-card" data-testid="ai-summary">
                            <div className="flex items-center gap-3">
                                <div className="h-12 w-12 rounded-2xl bg-violet-500/10 text-violet-700 flex items-center justify-center">
                                    <Quote className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="overline text-violet-600">Executive summary</div>
                                    <div className="font-display text-2xl text-slate-950 mt-1">AI interpretation</div>
                                </div>
                            </div>
                            <p className="mt-5 text-slate-700 leading-relaxed text-lg md:text-[17px]">
                                {ai.summary}
                            </p>
                        </div>

                        <div className="lg:col-span-5 ai-card p-6 floating-card">
                            <div className="overline text-violet-600">Strengths & Weaknesses</div>
                            <div className="mt-4 space-y-5">
                                <div>
                                    <div className="text-xs uppercase tracking-[0.22em] text-emerald-700 font-mono-data">Strengths</div>
                                    <ul data-testid="ai-strengths" className="mt-3 space-y-2 text-sm text-slate-700">
                                        {(ai.review?.strengths || []).map((s, i) => (
                                            <li key={i} className="flex gap-2">
                                                <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5" />
                                                <span>{s}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div>
                                    <div className="text-xs uppercase tracking-[0.22em] text-red-700 font-mono-data">Weaknesses</div>
                                    <ul data-testid="ai-weaknesses" className="mt-3 space-y-2 text-sm text-slate-700">
                                        {(ai.review?.weaknesses || []).map((s, i) => (
                                            <li key={i} className="flex gap-2">
                                                <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
                                                <span>{s}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <CardBlock
                            className="lg:col-span-6"
                            title="Career Advice"
                            icon={<Target className="h-4 w-4" />}
                            tone="violet"
                            list={ai.career_advice || []}
                            listTestId="ai-career-advice"
                        />

                        <CardBlock
                            className="lg:col-span-6"
                            title="Grammar & Phrasing"
                            icon={<Sparkles className="h-4 w-4" />}
                            tone="cyan"
                            list={ai.grammar_suggestions || []}
                            listTestId="ai-grammar"
                        />

                        <div className="lg:col-span-12 ai-card p-6 floating-card">
                            <div className="overline text-violet-600">Rewritten snippets</div>
                            <div data-testid="ai-rewrites" className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                                {(ai.rewritten_snippets || []).map((r, i) => (
                                    <div key={i} className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                                        <div className="text-xs text-slate-400 line-through">{r.original}</div>
                                        <div className="text-sm text-slate-700 mt-2 leading-relaxed">{r.improved}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="lg:col-span-7 ai-card p-6 floating-card">
                            <div className="overline text-violet-600">Likely Interview Questions</div>
                            <div data-testid="ai-interview" className="mt-4 space-y-3">
                                {(ai.interview_questions || []).map((q, i) => (
                                    <details key={i} className="group rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-900">
                                            <span>
                                                <span className="inline-flex items-center rounded-full border border-violet-500/15 bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-mono-data tracking-[0.2em] uppercase text-violet-700 mr-3">
                                                    {(q.topic || "General").toUpperCase()}
                                                </span>
                                                {q.question}
                                            </span>
                                            <ChevronDown className="h-4 w-4 text-slate-400 transition group-open:rotate-180" />
                                        </summary>
                                        <div className="mt-3 text-sm text-slate-600 leading-relaxed">
                                            Think in examples, outcomes, and the business impact behind your answer.
                                        </div>
                                    </details>
                                ))}
                            </div>
                        </div>

                        <div className="lg:col-span-5 ai-card p-6 floating-card" data-testid="ai-cover-letter">
                            <div className="overline text-violet-600">Cover Letter</div>
                            <p className="mt-4 text-slate-700 leading-relaxed whitespace-pre-wrap">
                                {ai.cover_letter}
                            </p>
                        </div>

                        <div className="lg:col-span-12 ai-card p-6 floating-card">
                            <div className="overline text-violet-600 flex items-center gap-2">
                                <BookOpen className="h-3.5 w-3.5" /> Learning Roadmap
                            </div>
                            <div data-testid="ai-roadmap" className="mt-5 relative">
                                <div className="absolute left-5 top-1 bottom-1 w-px bg-gradient-to-b from-violet-500 via-violet-400 to-cyan-400" />
                                <div className="space-y-4 pl-12">
                                    {(ai.learning_roadmap || []).map((p, i) => (
                                        <div key={i} className="relative rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
                                            <div className="absolute -left-[2.6rem] top-6 h-4 w-4 rounded-full border-4 border-white bg-violet-500 shadow-[0_0_0_6px_rgba(124,58,237,0.12)]" />
                                            <div className="text-xs font-mono-data tracking-[0.22em] uppercase text-violet-700">{p.phase}</div>
                                            <div className="font-display text-xl mt-2 text-slate-950">{p.focus}</div>
                                            <ul className="mt-3 space-y-1.5 text-sm text-slate-600 list-disc list-inside">
                                                {(p.resources || []).map((r, j) => (
                                                    <li key={j}>{r}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </motion.div>

            <div className="mt-14 text-center">
                <Link to="/upload" data-testid="analyze-another-btn" className="btn-outline inline-flex items-center gap-2">
                    <FileText className="h-4 w-4" /> Analyze another resume
                </Link>
            </div>
        </div>
    );
}

function DashboardSkeleton() {
    return (
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-12 md:py-14 relative z-10">
            <div className="report-card p-8 md:p-10 animate-pulse">
                <div className="flex flex-wrap items-start justify-between gap-6">
                    <div className="max-w-3xl space-y-4 w-full">
                        <div className="h-4 w-56 rounded-full bg-slate-200" />
                        <div className="h-6 w-32 rounded-full bg-violet-100" />
                        <div className="h-12 md:h-16 w-full max-w-4xl rounded-2xl bg-slate-200/80" />
                        <div className="h-4 w-full max-w-2xl rounded-full bg-slate-200/70" />
                        <div className="h-4 w-5/6 rounded-full bg-slate-200/70" />
                    </div>
                    <div className="h-12 w-56 rounded-full bg-slate-200" />
                </div>

                <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="h-28 rounded-3xl bg-slate-100" />
                    <div className="h-28 rounded-3xl bg-slate-100" />
                    <div className="h-28 rounded-3xl bg-slate-100" />
                </div>

                <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-4 h-[360px] rounded-[28px] bg-slate-100" />
                    <div className="lg:col-span-4 h-[360px] rounded-[28px] bg-slate-100" />
                    <div className="lg:col-span-4 h-[360px] rounded-[28px] bg-slate-100" />
                    <div className="lg:col-span-7 h-[320px] rounded-[28px] bg-slate-100" />
                    <div className="lg:col-span-5 h-[320px] rounded-[28px] bg-slate-100" />
                    <div className="lg:col-span-12 h-[220px] rounded-[28px] bg-slate-100" />
                </div>
            </div>
        </div>
    );
}

function qualityColor(q) {
    return (
        {
            Excellent: "text-emerald-700",
            Good: "text-cyan-700",
            Average: "text-amber-700",
            "Needs Improvement": "text-red-700",
        }[q] || "text-slate-950"
    );
}

function SectionHeader({ icon, tone, title, subtitle }) {
    const badge = tone === "ml" ? "text-cyan-700 bg-cyan-500/10 border-cyan-500/15" : "text-violet-700 bg-violet-500/10 border-violet-500/15";
    return (
        <div className="flex items-start gap-4">
            <div className={`h-11 w-11 flex items-center justify-center rounded-2xl border ${badge}`}>
                {icon}
            </div>
            <div>
                <div className="font-display text-2xl md:text-[28px] font-semibold tracking-tight text-slate-950">{title}</div>
                <div className="text-xs text-slate-500 font-mono-data tracking-[0.22em] uppercase mt-1">{subtitle}</div>
            </div>
        </div>
    );
}

function MetricHero({ label, value, tone = "text-slate-950" }) {
    return (
        <div className="report-card p-5 floating-card">
            <div className="overline">{label}</div>
            <div className={`font-display text-3xl md:text-[34px] mt-2 ${tone}`}>{value}</div>
        </div>
    );
}

function MiniStat({ label, value, tone = "text-slate-950", ...rest }) {
    return (
        <div {...rest} className="premium-panel p-4">
            <div className="overline">{label}</div>
            <div className={`font-display text-lg mt-2 ${tone}`}>{value}</div>
        </div>
    );
}

function ProgressBar({ label, value = 0, color = "#06B6D4", ...rest }) {
    const clamped = Math.max(0, Math.min(100, value));
    return (
        <div {...rest}>
            <div className="flex justify-between text-xs text-slate-500 mb-1.5 font-mono-data tracking-[0.18em] uppercase">
                <span>{label}</span>
                <span>{clamped}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${clamped}%`, backgroundColor: color }} />
            </div>
        </div>
    );
}

function SkillsCard({ skills }) {
    return (
        <div className="ml-card p-6 h-full floating-card" data-testid="extracted-skills-card">
            <div className="overline">Extracted Skills</div>
            <div className="font-display text-xl mt-2 mb-5 text-slate-950">Grouped across 7 categories</div>
            <div className="space-y-4">
                {Object.entries(skills || {}).map(([cat, items]) => (
                    <div key={cat}>
                        <div className="text-xs text-violet-700 font-mono-data tracking-[0.22em] uppercase mb-2">{cat}</div>
                        <div className="flex flex-wrap gap-2">
                            {items.length ? (
                                items.map((s) => (
                                    <span key={s} className="chip chip-neutral">
                                        {s}
                                    </span>
                                ))
                            ) : (
                                <span className="text-xs text-slate-400">No items detected</span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function CardBlock({ className = "", title, icon, tone, list, listTestId }) {
    const toneClass = tone === "violet" ? "text-violet-700" : "text-cyan-700";
    return (
        <div className={`ai-card p-6 floating-card ${className}`}>
            <div className="flex items-center gap-3">
                <div className={`h-11 w-11 rounded-2xl bg-white/90 flex items-center justify-center shadow-sm ${toneClass}`}>
                    {icon}
                </div>
                <div className="font-display text-xl text-slate-950">{title}</div>
            </div>
            <ul data-testid={listTestId} className="mt-4 space-y-2 text-sm text-slate-700">
                {list.map((item, index) => (
                    <li key={index} className="flex gap-2">
                        <CheckCircle2 className={`h-4 w-4 mt-0.5 ${toneClass}`} />
                        <span>{item}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
