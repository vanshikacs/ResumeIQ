import {
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Cell,
} from "recharts";

/**
 * Radar chart showing how many skills were detected in each category.
 * Uses the ML aesthetic (cyan, monospaced tick labels).
 */
export function SkillRadar({ skills = {} }) {
    const data = Object.entries(skills).map(([cat, items]) => ({
        category: cat.replace(" Skills", "").replace("Programming ", ""),
        count: items.length,
    }));
    if (!data.length) return null;

    return (
        <div
            data-testid="skill-radar-chart"
            className="ml-card p-6 h-full floating-card"
        >
            <div className="overline mb-1">Skill Category Map</div>
            <div className="font-display text-xl mb-4">
                Coverage across 7 categories
            </div>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={data}>
                        <defs>
                            <linearGradient id="skillRadarFill" x1="0" x2="0" y1="0" y2="1">
                                <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.45" />
                                <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.12" />
                            </linearGradient>
                        </defs>
                        <PolarGrid stroke="rgba(17,24,39,0.08)" />
                        <PolarAngleAxis
                            dataKey="category"
                            tick={{
                                fill: "#6B7280",
                                fontSize: 11,
                                fontFamily: "JetBrains Mono",
                            }}
                        />
                        <Radar
                            dataKey="count"
                            stroke="#7C3AED"
                            fill="url(#skillRadarFill)"
                            fillOpacity={0.25}
                            strokeWidth={2}
                        />
                    </RadarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

/**
 * Bar chart of top-role probabilities from the classifier.
 */
export function RoleProbBar({ probs = [] }) {
    const data = probs.slice(0, 5).map((p) => ({
        role: p.role,
        prob: Math.round(p.prob * 100),
    }));
    const colors = ["#8B5CF6", "#7C3AED", "#6D28D9", "#5B21B6", "#4C1D95"];
    return (
        <div
            data-testid="role-probability-chart"
            className="ml-card p-6 h-full floating-card"
        >
            <div className="overline mb-1">Job Role Probability</div>
            <div className="font-display text-xl mb-4">
                Top 5 predicted roles
            </div>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        layout="vertical"
                        data={data}
                        margin={{ left: 40, right: 20 }}
                    >
                        <XAxis
                            type="number"
                            domain={[0, 100]}
                            tick={{ fill: "#6B7280", fontSize: 10, fontFamily: "JetBrains Mono" }}
                            axisLine={{ stroke: "rgba(17,24,39,0.08)" }}
                            tickLine={false}
                        />
                        <YAxis
                            dataKey="role"
                            type="category"
                            tick={{ fill: "#374151", fontSize: 11, fontFamily: "Manrope" }}
                            width={140}
                            axisLine={{ stroke: "rgba(17,24,39,0.08)" }}
                            tickLine={false}
                        />
                        <Tooltip
                            cursor={{ fill: "rgba(124,58,237,0.08)" }}
                            contentStyle={{
                                background: "rgba(255,255,255,0.96)",
                                border: "1px solid rgba(17,24,39,0.08)",
                                borderRadius: 16,
                                fontSize: 12,
                                boxShadow: "0 18px 40px rgba(15, 23, 42, 0.12)",
                            }}
                        />
                        <Bar dataKey="prob" radius={[0, 14, 14, 0]}>
                            {data.map((_, i) => (
                                <Cell key={i} fill={colors[i]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
