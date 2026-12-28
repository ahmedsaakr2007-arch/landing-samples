"""Build one app's demo pack, stamped with the date it was made.

A pack is a database a live app downloads instead of seeding itself. It carries a
`demo_pack` settings row so any instance can be asked which data it is running:

    curl https://<app>.vercel.app/api/__pack   ->  {"pack": "28 Dec 2026"}

That row used to be added by hand after the app's seed had run, which meant the
first regeneration threw it away and the probe started answering null. So the
stamp belongs here, in the one path that produces a pack, not in the file.

    python3 scripts/make_pack.py platewise ../demo/13-meal-planner

The app's own `data/seed.py` still builds its database; this runs it, takes the
file it produced, stamps the row and writes demo-data/<app>.db.
"""

from __future__ import annotations

import argparse
import os
import shutil
import sqlite3
import subprocess
import sys
import tempfile
from datetime import date

APPS = {
    "envelope": "07-personal-finance",
    "reddrop": "09-blood-bank-management",
    "classbook": "10-school-gradebook",
    "servedesk": "11-it-helpdesk",
    "platewise": "13-meal-planner",
    "examhall": "14-online-exams",
    "pawscare": "15-vet-clinic",
    "parcelway": "16-courier",
}


def _stamp(path: str, when: str) -> None:
    con = sqlite3.connect(path)
    try:
        tables = {r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        if "settings" not in tables:
            raise SystemExit(f"{path} has no settings table, so the pack cannot be stamped")
        con.execute("DELETE FROM settings WHERE key = 'demo_pack'")
        con.execute("INSERT INTO settings (key, value) VALUES ('demo_pack', ?)", [when])
        con.commit()
    finally:
        con.close()


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("app", choices=sorted(APPS))
    ap.add_argument("repo", nargs="?", help="path to the app's repo (default: ../demo/<repo>)")
    ap.add_argument("--when", default=date.today().strftime("%-d %b %Y"), help='stamp text, default today as "28 Dec 2026"')
    ap.add_argument("--keep", action="store_true", help="leave the seed's own database in the repo")
    args = ap.parse_args()

    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    repo = os.path.abspath(args.repo or os.path.join(here, "..", "demo", APPS[args.app]))
    if not os.path.isdir(os.path.join(repo, "data")):
        raise SystemExit(f"{repo} does not look like an app repo")

    before = {}
    for name in os.listdir(repo):
        if name.endswith(".db"):
            before[name] = os.path.getmtime(os.path.join(repo, name))

    print(f"seeding {args.app} from {repo}")
    subprocess.run([sys.executable, os.path.join("data", "seed.py")], cwd=repo, check=True)

    produced = None
    for name in os.listdir(repo):
        if not name.endswith(".db"):
            continue
        path = os.path.join(repo, name)
        if name not in before or os.path.getmtime(path) > before[name]:
            produced = path
    if produced is None:
        raise SystemExit("the seed did not leave a new .db in the repo; teach this script where it writes")

    out = os.path.join(here, "demo-data", f"{args.app}.db")
    with tempfile.TemporaryDirectory() as tmp:
        staged = os.path.join(tmp, f"{args.app}.db")
        shutil.copy2(produced, staged)
        _stamp(staged, args.when)
        shutil.copy2(staged, out)

    if not args.keep:
        if os.path.basename(produced) in before:
            print(f"note: the seed also rewrote {produced}; the repo's own copy is now reseeded")
        else:
            os.remove(produced)  # only existed because we ran the seed

    size = os.path.getsize(out)
    con = sqlite3.connect(out)
    tables = con.execute("SELECT COUNT(*) FROM sqlite_master WHERE type='table'").fetchone()[0]
    pack = con.execute("SELECT value FROM settings WHERE key='demo_pack'").fetchone()
    con.close()
    print(f"wrote {out} ({size} bytes, {tables} tables) stamped {pack[0] if pack else 'MISSING'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
