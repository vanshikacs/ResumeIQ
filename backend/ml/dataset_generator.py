"""
Generates a realistic synthetic resume dataset.

Each sample includes:
    - resume_text : the full resume string
    - skills      : list of skills injected into the resume
    - job_role    : one of the 10 target job roles
    - ats_score   : numeric ATS score (0-100)
    - quality     : quality label (Excellent / Good / Average / Needs Improvement)

The dataset is saved as CSV under /app/backend/dataset/resumes.csv.
"""

import os
import random
import pandas as pd
from pathlib import Path

from ml.skills_data import ROLE_SKILLS, JOB_ROLES

# Fix the seed so the dataset is reproducible
random.seed(42)


# --------- Building blocks used to fabricate resume text ---------

FIRST_NAMES = ["Aditya", "Priya", "Rahul", "Neha", "Arjun", "Isha", "Kabir",
               "Sana", "Vikram", "Meera", "Rohan", "Ananya", "Aarav", "Diya"]
LAST_NAMES = ["Sharma", "Verma", "Iyer", "Khan", "Patel", "Reddy", "Nair",
              "Bose", "Gupta", "Kapoor", "Menon", "Rao"]

DEGREES = [
    "B.Tech in Computer Science", "M.Tech in Computer Science",
    "B.Sc in Information Technology", "MCA", "BCA",
    "B.E. in Electronics", "M.Sc in Data Science",
]

UNIVERSITIES = [
    "IIT Bombay", "IIT Delhi", "BITS Pilani", "VIT Vellore",
    "NIT Trichy", "SRM University", "Anna University",
    "Delhi University", "IISc Bangalore",
]

COMPANIES = ["Infosys", "TCS", "Wipro", "Google", "Microsoft", "Amazon",
             "Flipkart", "Zomato", "Paytm", "Accenture", "Deloitte",
             "IBM", "Capgemini", "Cognizant"]

# Sentence stubs to add variety and realistic content
ACHIEVEMENTS = [
    "Improved system performance by 35% through code optimization.",
    "Reduced deployment time by 50% using CI/CD pipelines.",
    "Won 1st place in a national-level hackathon.",
    "Published a research paper on machine learning at IEEE conference.",
    "Led a team of 5 engineers to deliver a project ahead of schedule.",
    "Mentored 10+ junior developers on best coding practices.",
    "Automated data workflows saving 20 hours per week.",
    "Awarded 'Employee of the Quarter' for outstanding contributions.",
]

PROJECT_TEMPLATES = [
    "Built a {role_kw} platform using {skills}. Achieved measurable business impact.",
    "Designed and deployed a scalable {role_kw} system leveraging {skills}.",
    "Developed a production-grade {role_kw} application with {skills}.",
    "Created an end-to-end {role_kw} solution powered by {skills}.",
]

ROLE_KEYWORDS = {
    "Software Engineer": "software",
    "Data Scientist": "data analytics",
    "ML Engineer": "machine learning",
    "Backend Developer": "backend",
    "Frontend Developer": "frontend",
    "Full Stack Developer": "full stack",
    "Business Analyst": "business analytics",
    "Cloud Engineer": "cloud",
    "Cybersecurity Analyst": "cybersecurity",
    "UI/UX Designer": "UI/UX",
}


def _pick_skills(role: str, richness: float) -> list[str]:
    """Pick a subset of role skills. `richness` is 0..1."""
    role_skills = ROLE_SKILLS[role]
    k = max(3, int(len(role_skills) * richness))
    return random.sample(role_skills, k=min(k, len(role_skills)))


def _generate_resume(role: str, richness: float) -> tuple[str, list[str]]:
    """Return (resume_text, skills_used)."""
    name = f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"
    skills = _pick_skills(role, richness)
    degree = random.choice(DEGREES)
    university = random.choice(UNIVERSITIES)
    years = random.randint(0, 8)

    # Objective section
    parts = [
        f"{name}",
        f"Email: {name.lower().replace(' ', '.')}@example.com | Phone: +91-9{random.randint(100000000, 999999999)}",
        "",
        "OBJECTIVE",
        f"Passionate {role} with {years} years of experience delivering impactful "
        f"{ROLE_KEYWORDS[role]} solutions. Seeking to leverage expertise in "
        f"{', '.join(skills[:3])} to drive innovation.",
        "",
        "EDUCATION",
        f"{degree} — {university} ({2015 + random.randint(0, 8)})",
        "",
        "SKILLS",
        ", ".join(skills),
        "",
        "EXPERIENCE",
    ]

    # Add work experience blocks proportional to richness
    num_jobs = 1 + int(richness * 3)
    for _ in range(num_jobs):
        company = random.choice(COMPANIES)
        title = role
        parts.append(f"{title} — {company} ({2016 + random.randint(0, 8)} - Present)")
        # Two to three bullet points per job
        n_bullets = 2 + int(richness * 2)
        for _b in range(n_bullets):
            parts.append(f"  - {random.choice(ACHIEVEMENTS)}")
        parts.append("")

    # Projects
    parts.append("PROJECTS")
    for _ in range(1 + int(richness * 2)):
        tmpl = random.choice(PROJECT_TEMPLATES)
        parts.append(
            "  - " + tmpl.format(
                role_kw=ROLE_KEYWORDS[role],
                skills=", ".join(random.sample(skills, k=min(3, len(skills)))),
            )
        )

    # Certifications for richer resumes
    if richness > 0.5:
        parts.append("")
        parts.append("CERTIFICATIONS")
        certs = [
            "AWS Certified Solutions Architect",
            "Google Professional Data Engineer",
            "Microsoft Azure Fundamentals",
            "TensorFlow Developer Certificate",
            "Certified Kubernetes Administrator",
        ]
        for c in random.sample(certs, k=min(2, len(certs))):
            parts.append(f"  - {c}")

    return "\n".join(parts), skills


def _score_resume(role: str, skills: list[str], text: str) -> tuple[int, str]:
    """
    Compute a deterministic ATS score and quality label based on:
      - skill coverage vs role required skills
      - resume length
      - presence of achievements / projects
      - certifications section
    """
    required = set(ROLE_SKILLS[role])
    present = set(skills) & required
    coverage = len(present) / len(required)          # 0..1
    length_factor = min(len(text) / 2000, 1.0)       # cap at ~2000 chars
    has_certs = 1 if "CERTIFICATIONS" in text else 0
    project_bonus = min(text.count("PROJECT"), 2) * 0.05

    raw = (
        coverage * 55        # skills are the biggest factor
        + length_factor * 25
        + has_certs * 10
        + project_bonus * 100
    )
    # Add a small amount of noise so the ML model has to generalize
    noise = random.uniform(-4, 4)
    score = max(0, min(100, int(round(raw + noise))))

    if score >= 85:
        quality = "Excellent"
    elif score >= 70:
        quality = "Good"
    elif score >= 55:
        quality = "Average"
    else:
        quality = "Needs Improvement"

    return score, quality


def generate_dataset(n_samples: int = 2000, out_path: str | None = None) -> pd.DataFrame:
    """Generate `n_samples` synthetic resumes evenly distributed across roles."""
    rows = []
    for _ in range(n_samples):
        role = random.choice(JOB_ROLES)
        # richness is a hidden 'quality knob' — decides skill count & length
        richness = random.uniform(0.2, 1.0)
        text, skills = _generate_resume(role, richness)
        score, quality = _score_resume(role, skills, text)
        rows.append({
            "resume_text": text,
            "skills": "|".join(skills),
            "job_role": role,
            "ats_score": score,
            "quality": quality,
        })

    df = pd.DataFrame(rows)

    if out_path is None:
        out_path = Path(__file__).resolve().parent.parent / "dataset" / "resumes.csv"
    else:
        out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(out_path, index=False)
    print(f"[dataset] saved {len(df)} samples → {out_path}")
    return df


if __name__ == "__main__":
    generate_dataset()
