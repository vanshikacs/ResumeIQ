import { motion } from "framer-motion";
import {
    Cpu,
    Brain,
    FileText,
    Database,
    ChartBar,
    Layers,
    Github,
} from "lucide-react";

const PIPELINE = [
    {
        step: "01",
        title: "PDF Extraction",
        desc: "PyMuPDF pulls text with pdfplumber as a fallback for tricky layouts.",
        icon: <FileText className="h-5 w-5" />,
        tone: "cyan",
    },
    {
        step: "02",
        title: "NLP Cleaning",
        desc: "Tokenization, stopword removal and lemmatization via NLTK + regex.",
        icon: <Layers className="h-5 w-5" />,
        tone: "cyan",
    },
    {
        step: "03",
        title: "ML Prediction",
        desc: "TF-IDF vectorizer feeds three Scikit-learn models (regressor + two classifiers).",
        icon: <Cpu className="h-5 w-5" />,
        tone: "cyan",
    },
    {
        step: "04",
        title: "AI Insights",
        desc: "Predicted role + missing skills are handed to Gemini 2.5 Flash for review.",
        icon: <Brain className="h-5 w-5" />,
        tone: "purple",
    },
    {
        step: "05",
        title: "Report",
        desc: "WeasyPrint compiles a polished PDF that combines ML metrics and AI insights.",
        icon: <ChartBar className="h-5 w-5" />,
        tone: "purple",
    },
];

const STACK = [
    { label: "Python", role: "Core language" },
    { label: "FastAPI", role: "Backend REST API" },
    { label: "Scikit-learn", role: "ML models" },
    { label: "TF-IDF", role: "Feature extraction" },
    { label: "PyMuPDF · pdfplumber", role: "PDF extraction" },
    { label: "NLTK", role: "Text preprocessing" },
    { label: "Gemini 2.5 Flash", role: "Generative AI" },
    { label: "SQLite", role: "Persistence" },
    { label: "WeasyPrint", role: "PDF reports" },
    { label: "React + Tailwind", role: "Frontend UI" },
    { label: "Recharts", role: "Data visualisation" },
    { label: "Framer Motion", role: "Micro-interactions" },
];

export default function About() {
    return (
        <div data-testid="about-page" className="max-w-7xl mx-auto px-6 md:px-8 py-12 md:py-16 relative z-10">
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center max-w-3xl mx-auto"
            >
                <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/15 bg-white/80 px-3.5 py-2 text-xs text-slate-600 shadow-sm backdrop-blur-xl font-mono-data tracking-[0.18em] uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-violet-600" /> About the project
                </div>
                <h1 className="font-display text-4xl md:text-5xl lg:text-[58px] font-semibold tracking-tighter mt-5 text-slate-950 leading-[0.96]">
                    A premium AI resume product built for demos and recruiters.
                </h1>
                <p className="mt-6 text-slate-600 leading-relaxed text-base md:text-lg">
                    ResumeIQ AI is a final-year AI/ML project that clearly separates{" "}
                    <span className="text-cyan-300">Machine Learning</span> (Scikit-learn
                    for numeric predictions) from{" "}
                    <span className="text-purple-300">Artificial Intelligence</span>{" "}
                    (Gemini 2.5 Flash for qualitative writing). The ML models were
                    trained on 2,000 synthetic resumes generated inside the project.
                </p>
            </motion.div>

            {/* Pipeline */}
            <div className="mt-16">
                <div className="overline">The pipeline</div>
                <h2 className="font-display text-2xl md:text-3xl font-semibold mt-2 text-slate-950">
                    Five deterministic steps
                </h2>
                <div className="mt-8 grid grid-cols-1 md:grid-cols-5 gap-3">
                    {PIPELINE.map((p, i) => (
                        <motion.div
                            key={p.step}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.08 }}
                            className={`p-5 ${p.tone === "cyan" ? "ml-card" : "ai-card"} floating-card`}
                        >
                            <div
                                className={`overline ${
                                    p.tone === "cyan"
                                        ? "text-cyan-400"
                                        : "text-purple-300"
                                }`}
                            >
                                {p.step}
                            </div>
                            <div className="mt-2 flex items-center gap-2">
                                <div className={p.tone === "cyan" ? "text-cyan-700" : "text-violet-700"}>
                                    {p.icon}
                                </div>
                                <div className="font-display text-lg font-semibold text-slate-950">
                                    {p.title}
                                </div>
                            </div>
                            <div className="text-sm text-slate-600 mt-2 leading-relaxed">
                                {p.desc}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* ML vs AI table */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="ml-card p-6 floating-card">
                    <div className="overline text-cyan-600">Machine Learning module</div>
                    <div className="font-display text-2xl mt-2 text-slate-950">Numbers, not opinions</div>
                    <ul className="mt-4 space-y-2 text-sm text-slate-600 list-disc list-inside">
                        <li>ATS Score Regressor · RandomForest · R² 0.94</li>
                        <li>Quality Classifier · RandomForest · 4 labels</li>
                        <li>Job Role Classifier · Logistic Regression · 10 roles</li>
                        <li>Skill Extraction · dictionary + regex + NLTK</li>
                        <li>Similarity Ranking · TF-IDF cosine vs training corpus</li>
                    </ul>
                </div>
                <div className="ai-card p-6 floating-card">
                    <div className="overline text-violet-600">Artificial Intelligence module</div>
                    <div className="font-display text-2xl mt-2 text-slate-950">Words, not scores</div>
                    <ul className="mt-4 space-y-2 text-sm text-slate-600 list-disc list-inside">
                        <li>Executive summary of the candidate</li>
                        <li>Strengths & weaknesses review</li>
                        <li>Grammar & phrasing suggestions</li>
                        <li>Rewritten resume snippets</li>
                        <li>Career advice tailored to the predicted role</li>
                        <li>Interview questions (technical + behavioural)</li>
                        <li>Cover letter draft</li>
                        <li>30 / 90 / 180-day learning roadmap</li>
                    </ul>
                </div>
            </div>

            {/* Stack */}
            <div className="mt-16">
                <div className="overline">Tech stack</div>
                <h2 className="font-display text-2xl md:text-3xl font-semibold mt-2 text-slate-950">
                    Every dependency is open-source
                </h2>
                <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
                    {STACK.map((s) => (
                        <div
                            key={s.label}
                            className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm"
                        >
                            <div className="font-display text-sm font-semibold text-slate-950">
                                {s.label}
                            </div>
                            <div className="text-xs text-slate-500 mt-1">{s.role}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* How to run */}
            <div className="mt-16 ml-card p-6 floating-card">
                <div className="overline text-cyan-600 flex items-center gap-2">
                    <Database className="h-3.5 w-3.5" /> Run in VS Code
                </div>
                <div className="mt-3 font-mono-data text-xs text-slate-600 leading-6 whitespace-pre">
                    {`# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python train_models.py
uvicorn server:app --reload

# Frontend
cd frontend
yarn install
yarn start`}
                </div>
            </div>

            <div className="mt-14 text-center text-xs text-slate-500 font-mono-data flex items-center justify-center gap-2">
                <Github className="h-3.5 w-3.5" /> Built for college presentations,
                hackathons, and interviews.
            </div>
        </div>
    );
}
