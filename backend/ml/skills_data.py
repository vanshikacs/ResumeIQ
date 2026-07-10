"""
Skills dictionary organized by category.
Also stores role -> required skills mapping used for skill-match scoring
and dataset synthesis. Beginner-friendly and easy to extend.
"""

# ---------------------------------------------------------------
# Master skills grouped by category (used for skill extraction)
# ---------------------------------------------------------------
SKILL_CATEGORIES = {
    "Programming Languages": [
        "python", "java", "javascript", "typescript", "c++", "c#", "go",
        "rust", "ruby", "php", "swift", "kotlin", "scala", "r", "matlab",
        "sql", "bash", "shell",
    ],
    "Frameworks": [
        "react", "angular", "vue", "next.js", "nuxt", "svelte", "django",
        "flask", "fastapi", "spring", "spring boot", "express", "nestjs",
        ".net", "laravel", "rails", "flutter", "react native",
    ],
    "Libraries": [
        "pandas", "numpy", "scipy", "scikit-learn", "sklearn", "tensorflow",
        "pytorch", "keras", "matplotlib", "seaborn", "plotly", "opencv",
        "nltk", "spacy", "huggingface", "transformers", "langchain",
        "jquery", "d3", "redux", "axios",
    ],
    "Databases": [
        "mysql", "postgresql", "postgres", "mongodb", "sqlite", "redis",
        "cassandra", "dynamodb", "oracle", "sql server", "mariadb",
        "elasticsearch", "neo4j", "firebase",
    ],
    "Cloud": [
        "aws", "azure", "gcp", "google cloud", "heroku", "digitalocean",
        "vercel", "netlify", "cloudflare", "s3", "ec2", "lambda",
        "cloudfront", "route53", "iam", "rds",
    ],
    "Tools": [
        "docker", "kubernetes", "jenkins", "git", "github", "gitlab",
        "bitbucket", "jira", "confluence", "postman", "swagger", "linux",
        "terraform", "ansible", "airflow", "kafka", "rabbitmq", "nginx",
        "figma", "vs code", "intellij", "webpack", "vite", "npm", "yarn",
    ],
    "Soft Skills": [
        "communication", "leadership", "teamwork", "problem solving",
        "critical thinking", "time management", "adaptability", "creativity",
        "collaboration", "presentation", "agile", "scrum", "mentoring",
        "project management", "analytical thinking",
    ],
}

# Flatten into one lookup list (all lowercase already)
ALL_SKILLS = sorted({s for skills in SKILL_CATEGORIES.values() for s in skills})


# ---------------------------------------------------------------
# Job roles supported by the classifier
# ---------------------------------------------------------------
JOB_ROLES = [
    "Software Engineer",
    "Data Scientist",
    "ML Engineer",
    "Backend Developer",
    "Frontend Developer",
    "Full Stack Developer",
    "Business Analyst",
    "Cloud Engineer",
    "Cybersecurity Analyst",
    "UI/UX Designer",
]


# ---------------------------------------------------------------
# Ideal skill sets per role (used for skill-match % + synthesis)
# ---------------------------------------------------------------
ROLE_SKILLS = {
    "Software Engineer": [
        "python", "java", "c++", "git", "sql", "docker", "linux",
        "problem solving", "algorithms", "data structures", "agile",
    ],
    "Data Scientist": [
        "python", "pandas", "numpy", "scikit-learn", "matplotlib", "seaborn",
        "sql", "tensorflow", "statistics", "jupyter", "r", "analytical thinking",
    ],
    "ML Engineer": [
        "python", "pytorch", "tensorflow", "scikit-learn", "pandas", "numpy",
        "docker", "kubernetes", "aws", "mlops", "spark", "airflow",
    ],
    "Backend Developer": [
        "python", "java", "node.js", "fastapi", "django", "spring boot",
        "postgresql", "mongodb", "redis", "docker", "rest api", "sql",
    ],
    "Frontend Developer": [
        "javascript", "typescript", "react", "vue", "html", "css",
        "tailwind", "redux", "next.js", "webpack", "vite", "figma",
    ],
    "Full Stack Developer": [
        "react", "node.js", "typescript", "python", "postgresql", "mongodb",
        "docker", "aws", "git", "fastapi", "next.js", "tailwind",
    ],
    "Business Analyst": [
        "sql", "excel", "power bi", "tableau", "python", "communication",
        "presentation", "problem solving", "agile", "jira", "requirements analysis",
    ],
    "Cloud Engineer": [
        "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "linux",
        "ansible", "ci/cd", "python", "networking", "iam",
    ],
    "Cybersecurity Analyst": [
        "network security", "penetration testing", "siem", "python",
        "linux", "wireshark", "nmap", "burp suite", "iso 27001",
        "risk assessment", "incident response", "cryptography",
    ],
    "UI/UX Designer": [
        "figma", "sketch", "adobe xd", "wireframing", "prototyping",
        "user research", "usability testing", "design systems", "css",
        "html", "creativity", "communication",
    ],
}

# Extend ALL_SKILLS with role-specific extras
_extra = {s for skills in ROLE_SKILLS.values() for s in skills}
ALL_SKILLS = sorted(set(ALL_SKILLS) | _extra)
