import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
    Brain,
    Sparkles,
    LineChart,
    Cpu,
    FileCode,
    Rocket,
    ShieldCheck,
    Zap,
    ArrowRight,
} from "lucide-react";

const signals = [
    { label: "ATS", value: "92", tone: "text-violet-700" },
    { label: "Role", value: "Product Analyst", tone: "text-slate-900" },
    { label: "Quality", value: "Excellent", tone: "text-emerald-700" },
];

export default function Landing() {
    return (
        <div data-testid="landing-page" className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
            <section className="pt-10 md:pt-14 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7">
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55 }}
                    >
                        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/15 bg-white/75 px-3.5 py-2 text-xs text-slate-600 shadow-sm backdrop-blur-xl font-mono-data tracking-[0.18em] uppercase">
                            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 animate-pulse" />
                            AI powered resume intelligence
                        </div>
                        <h1
                            data-testid="hero-title"
                            className="font-display text-5xl md:text-6xl lg:text-[64px] font-semibold tracking-tighter leading-[0.95] mt-6 text-slate-950 max-w-3xl"
                        >
                            Analyze Your Resume
                            <br />
                            Like a Recruiter.
                            <br />
                            <span className="gradient-text-ai">Powered by AI.</span>
                        </h1>
                        <p className="mt-6 text-slate-600 max-w-xl text-base md:text-lg leading-relaxed">
                            Get ATS Score, Resume Quality, Skill Analysis, Job Role
                            Prediction, Interview Questions, Career Advice, Learning
                            Roadmap, and AI Resume Review within seconds.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <Link
                                to="/upload"
                                data-testid="hero-analyze-cta"
                                className="btn-ai inline-flex items-center gap-2"
                            >
                                <Sparkles className="h-4 w-4" />
                                Upload Resume
                            </Link>
                            <Link
                                to="/about"
                                data-testid="hero-about-cta"
                                className="btn-outline inline-flex items-center gap-2"
                            >
                                View Sample Report <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
                            <Stat label="ATS score" value="92" tone="ml" />
                            <Stat label="Recruiter fit" value="Excellent" tone="ai" />
                            <Stat label="Insights" value="8" tone="ml" />
                        </div>
                    </motion.div>
                </div>

                <div className="lg:col-span-5 relative">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.15 }}
                        className="report-card p-5 relative z-10 grid-scanlines floating-card hero-gradient"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <div className="overline text-violet-500">AI report preview</div>
                                <div className="font-display text-2xl font-semibold text-slate-950 mt-2">
                                    ResumeIQ Dashboard
                                </div>
                            </div>
                            <div className="badge-pill text-violet-700 border-violet-500/15 bg-violet-500/10">
                                Live preview
                            </div>
                        </div>

                        <div className="mt-5 grid grid-cols-3 gap-3">
                            {signals.map((signal) => (
                                <div key={signal.label} className="premium-panel p-3.5 floating-card">
                                    <div className="overline">{signal.label}</div>
                                    <div className={`font-display text-xl mt-2 ${signal.tone}`}>
                                        {signal.value}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-5 grid grid-cols-[1.05fr_0.95fr] gap-4 items-stretch">
                            <div className="premium-panel p-4 floating-card">
                                <div className="flex items-center justify-between">
                                    <div className="overline text-violet-500">ATS Gauge</div>
                                    <div className="text-xs text-slate-500">Animated 92</div>
                                </div>
                                <div className="mt-3 flex items-center justify-center">
                                    <div className="h-40 w-40 rounded-full bg-gradient-to-br from-violet-500/10 via-white to-cyan-500/10 flex items-center justify-center">
                                        <div className="h-28 w-28 rounded-full bg-white shadow-inner flex flex-col items-center justify-center">
                                            <div className="text-4xl font-display font-semibold text-slate-950">92</div>
                                            <div className="text-[11px] text-slate-500 mt-1 font-mono-data tracking-[0.2em] uppercase">ATS</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="premium-panel p-4 floating-card flex flex-col gap-3">
                                <div className="overline text-cyan-500">Resume preview</div>
                                <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-violet-950 p-4 text-white shadow-lg flex-1">
                                    <div className="flex items-center justify-between text-[11px] font-mono-data tracking-[0.22em] uppercase text-white/60">
                                        <span>Senior Product Analyst</span>
                                        <span>PDF</span>
                                    </div>
                                    <div className="mt-5 space-y-2">
                                        <div className="h-2.5 rounded-full bg-white/20 w-4/5" />
                                        <div className="h-2.5 rounded-full bg-white/10 w-full" />
                                        <div className="h-2.5 rounded-full bg-white/10 w-11/12" />
                                    </div>
                                    <div className="mt-5 grid grid-cols-2 gap-2">
                                        <div className="rounded-xl bg-white/10 p-3">
                                            <div className="text-[11px] text-white/60">Skill Match</div>
                                            <div className="text-2xl font-display mt-1">87%</div>
                                        </div>
                                        <div className="rounded-xl bg-white/10 p-3">
                                            <div className="text-[11px] text-white/60">AI Analysis</div>
                                            <div className="text-2xl font-display mt-1 text-cyan-300">8</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.35 }}
                            className="ai-card p-4 mt-4 md:ml-14 relative floating-card"
                        >
                            <div className="overline text-violet-600">AI Summary</div>
                            <div className="mt-3 text-sm text-slate-700 leading-relaxed">
                                <span className="font-semibold text-violet-700">Strengths:</span>{" "}
                                Strong project ownership, clear business framing, and a balanced
                                mix of analysis and execution.
                            </div>
                            <div className="mt-3 text-sm text-slate-600 leading-relaxed">
                                <span className="font-semibold text-cyan-700">To improve:</span>{" "}
                                Add sharper metrics, more role-specific keywords, and a concise
                                impact narrative.
                            </div>
                            <div className="mt-4 inline-flex items-center gap-2 text-xs text-violet-700 bg-violet-500/10 px-3 py-1.5 rounded-full border border-violet-500/15">
                                <Sparkles className="h-3.5 w-3.5" /> Generated in seconds
                            </div>
                        </motion.div>

                        <div aria-hidden className="absolute -top-10 -right-10 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl -z-0" />
                        <div aria-hidden className="absolute -bottom-10 -left-10 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl -z-0" />
                    </motion.div>
                </div>
            </section>

            <section className="pb-24">
                <div className="text-center max-w-2xl mx-auto">
                    <div className="overline">Premium intelligence suite</div>
                    <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight mt-2 text-slate-950">
                        Recruiter-friendly insights, polished like a premium report
                    </h2>
                    <p className="text-slate-600 mt-4">
                        Clear signals, elegant surfaces, and instant readability across
                        ATS scoring, role prediction, AI review, and career guidance.
                    </p>
                </div>

                <div className="mt-14 grid grid-cols-1 md:grid-cols-6 gap-4">
                    <Feature className="md:col-span-3" tone="ml" icon={<Cpu className="h-5 w-5" />} title="ATS Score Engine" desc="Instant score with recruiter-style visibility into fit, quality, and signal density." />
                    <Feature className="md:col-span-3" tone="ai" icon={<Sparkles className="h-5 w-5" />} title="Gemini Resume Reviewer" desc="Executive summary, strengths, weaknesses, interview questions, roadmap, and cover letter." />
                    <Feature className="md:col-span-2" tone="ml" icon={<Brain className="h-5 w-5" />} title="Role Prediction" desc="Confidence-backed job role suggestions with a polished executive presentation." />
                    <Feature className="md:col-span-2" tone="ml" icon={<LineChart className="h-5 w-5" />} title="Skill Match" desc="Beautiful category maps and keyword alignment at a glance." />
                    <Feature className="md:col-span-2" tone="ai" icon={<FileCode className="h-5 w-5" />} title="Premium Report" desc="Downloadable PDF output that feels made for recruiters and portfolio demos." />
                    <Feature className="md:col-span-3" tone="ml" icon={<ShieldCheck className="h-5 w-5" />} title="Skill Extraction" desc="Structured detection across programming, cloud, AI, frontend, backend, database, and tools." />
                    <Feature className="md:col-span-3" tone="ai" icon={<Rocket className="h-5 w-5" />} title="Learning Roadmap" desc="A modern 30/90/180-day path with milestones and resources that feel intentional." />
                </div>
            </section>

            <section className="pb-24">
                <div className="ai-card p-10 md:p-14 text-center">
                    <div className="overline text-violet-600">Ready when you are</div>
                    <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight mt-3 text-slate-950">
                        Upload once. Get a recruiter-grade report in seconds.
                    </h2>
                    <p className="text-slate-600 mt-4 max-w-xl mx-auto">
                        Instant ATS score, skill analysis, AI feedback, interview prep,
                        and a polished downloadable report without any setup.
                    </p>
                    <div className="mt-8 flex justify-center">
                        <Link to="/upload" data-testid="cta-analyze-btn" className="btn-ai inline-flex items-center gap-2">
                            <Zap className="h-4 w-4" /> Upload Resume
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}

function Stat({ label, value, tone }) {
    const color = tone === "ml" ? "text-cyan-700" : "text-violet-700";
    return (
        <div className="premium-panel p-4 text-left">
            <div className={`font-mono-data text-2xl ${color}`}>{value}</div>
            <div className="text-[11px] text-slate-500 mt-1 uppercase tracking-[0.22em] font-mono-data">{label}</div>
        </div>
    );
}

function Feature({ className = "", tone, icon, title, desc }) {
    const style = tone === "ml" ? "ml-card" : "ai-card";
    return (
        <div className={`${style} p-6 floating-card ${className}`}>
            <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-white/85 flex items-center justify-center text-violet-700 shadow-sm">
                    {icon}
                </div>
                <div className="font-display text-lg font-semibold text-slate-950">{title}</div>
            </div>
            <div className="text-sm text-slate-600 mt-3 leading-relaxed">{desc}</div>
        </div>
    );
}