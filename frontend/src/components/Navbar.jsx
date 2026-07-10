import { NavLink, Link } from "react-router-dom";
import { Sparkles, ArrowUpRight } from "lucide-react";

const links = [
    { to: "/", label: "Home", end: true },
    { to: "/upload", label: "Analyze" },
    { to: "/history", label: "History" },
    { to: "/about", label: "About" },
];

export default function Navbar() {
    return (
        <header
            data-testid="navbar"
            className="sticky top-0 z-40 px-3 pt-3"
        >
            <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between glass-panel rounded-[28px] border border-white/70 shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
                <Link to="/" data-testid="navbar-logo" className="flex items-center gap-3 group">
                    <div className="h-10 w-10 rounded-2xl gradient-ai flex items-center justify-center shadow-[0_16px_36px_rgba(124,58,237,0.28)] transition-transform duration-200 group-hover:-translate-y-0.5">
                        <Sparkles className="h-4.5 w-4.5 text-white" strokeWidth={2} />
                    </div>
                    <div>
                        <div className="font-display font-semibold text-[15px] leading-none tracking-tight text-slate-900">
                            ResumeIQ AI
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 font-mono-data tracking-[0.22em] uppercase">
                            Premium resume intelligence
                        </div>
                    </div>
                </Link>

                <nav className="hidden md:flex items-center gap-2">
                    {links.map((l) => (
                        <NavLink
                            key={l.to}
                            to={l.to}
                            end={l.end}
                            data-testid={`nav-${l.label.toLowerCase()}`}
                            className={({ isActive }) =>
                                `px-4 py-2 rounded-full text-sm font-medium transition ${
                                    isActive
                                        ? "bg-slate-900 text-white shadow-[0_12px_28px_rgba(15,23,42,0.18)]"
                                        : "text-slate-600 hover:text-slate-900 hover:bg-white/75"
                                }`
                            }
                        >
                            {l.label}
                        </NavLink>
                    ))}
                </nav>

                <Link
                    to="/upload"
                    data-testid="navbar-cta"
                    className="btn-ai text-sm hidden md:inline-flex"
                >
                    Analyze Resume <ArrowUpRight className="h-4 w-4" />
                </Link>
            </div>
        </header>
    );
}
