export default function Footer() {
    return (
        <footer
            data-testid="footer"
            className="mt-24 py-10 relative z-10"
        >
            <div className="max-w-7xl mx-auto px-6 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
                <div className="font-mono-data tracking-[0.28em] uppercase">
                    ResumeIQ AI · {new Date().getFullYear()}
                </div>
                <div className="flex flex-wrap items-center gap-3 justify-center md:justify-end">
                    <span className="inline-flex items-center gap-1.5">
                        ATS by
                        <span className="inline-flex items-center rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-0.5 text-cyan-700">
                            Scikit-learn
                        </span>
                    </span>
                    <span className="opacity-40 hidden sm:inline">•</span>
                    <span className="inline-flex items-center gap-1.5">
                        Insights by
                        <span className="inline-flex items-center rounded-full border border-violet-500/20 bg-violet-500/10 px-2.5 py-0.5 text-violet-700">
                            Gemini 2.5 Flash
                        </span>
                    </span>
                </div>
            </div>
        </footer>
    );
}
