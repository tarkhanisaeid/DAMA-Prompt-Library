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

db.execute("PRAGMA foreign_keys=ON")
prompt_id = db.execute("select id from prompts limit 1").fetchone()[0]
db.execute("insert into creative_assets(id,title,category,source_url,prompt_id) values(?,?,?,?,?)",("AL-TEST","Test","example","https://example.test/image.png",prompt_id))
assert db.execute("select count(*) from creative_assets").fetchone()[0] == 1
try:
    db.execute("update creative_assets set visibility='public' where id='AL-TEST'")
    raise AssertionError("rights constraint failed")
except sqlite3.IntegrityError:
    pass
db.execute("update creative_assets set visibility='public',status='approved',rights_status='cleared' where id='AL-TEST'")
sql = "select CASE WHEN EXISTS(SELECT 1 FROM prompts WHERE prompts.id=creative_assets.prompt_id AND prompts.status='published') THEN prompt_id ELSE NULL END from creative_assets where id='AL-TEST'"
assert db.execute(sql).fetchone()[0] is None
db.execute("update prompts set status='published' where id=?",(prompt_id,))
assert db.execute(sql).fetchone()[0] == prompt_id
print("Asset migrations, rights constraints and published prompt linkage verified")
