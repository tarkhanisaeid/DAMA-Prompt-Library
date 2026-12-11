import sqlite3, pathlib, json
db=sqlite3.connect(":memory:")
for f in sorted(pathlib.Path("migrations").glob("*.sql")):
    db.executescript(f.read_text(encoding="utf-8"))
assert db.execute("select count(*) from prompts").fetchone()[0]==50
assert db.execute("select count(*) from prompts where status='published'").fetchone()[0]==0
assert db.execute("select count(*) from prompt_history").fetchone()[0]==50
for (snapshot,) in db.execute("select snapshot from prompt_history"):
    assert json.loads(snapshot)["status"]=="draft"
print("SQLite migrations and 50 draft histories verified")
