"""
Convenience wrapper that lets students run  `python train_models.py`
from the project root, matching the instructions in the problem statement.
"""

import sys
from pathlib import Path

# Make the `ml` package importable when running from /app/backend
sys.path.insert(0, str(Path(__file__).resolve().parent))

from ml.train_models import train_all  # noqa: E402

if __name__ == "__main__":
    train_all()
