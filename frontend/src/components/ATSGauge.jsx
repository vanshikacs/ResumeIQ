import { motion } from "framer-motion";

/**
 * Circular ATS score gauge (0-100).
 * Cyan/blue at high score, amber at mid, red at low.
 */
export default function ATSGauge({ score = 0 }) {
    const clamped = Math.max(0, Math.min(100, score));
    const radius = 78;
    const stroke = 12;
    const c = 2 * Math.PI * radius;
    const dash = (c * clamped) / 100;

    let color = "#EF4444";
    let label = "Needs Work";
    if (clamped >= 71) {
        color = "#10B981";
        label = "Strong";
    } else if (clamped >= 41) {
        color = "#F59E0B";
        label = "Moderate";
    }

    return (
        <div
            data-testid="ats-score-gauge"
            className="flex flex-col items-center justify-center"
        >
            <div className="relative">
                <div className="absolute inset-8 rounded-full bg-violet-500/10 blur-2xl" aria-hidden="true" />
                <svg width="200" height="200" viewBox="0 0 200 200">
                    <circle
                        cx="100"
                        cy="100"
                        r={radius}
                        stroke="rgba(15,23,42,0.06)"
                        strokeWidth={stroke}
                        fill="none"
                    />
                    <motion.circle
                        cx="100"
                        cy="100"
                        r={radius}
                        stroke={color}
                        strokeWidth={stroke}
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${dash} ${c}`}
                        transform="rotate(-90 100 100)"
                        initial={{ strokeDasharray: `0 ${c}` }}
                        animate={{ strokeDasharray: `${dash} ${c}` }}
                        transition={{ duration: 1.35, ease: "easeOut" }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="overline">ATS Score</div>
                    <div
                        className="font-mono-data text-5xl font-semibold"
                        style={{ color }}
                        data-testid="ats-score-value"
                    >
                        {clamped}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">{label}</div>
                </div>
            </div>
        </div>
    );
}
