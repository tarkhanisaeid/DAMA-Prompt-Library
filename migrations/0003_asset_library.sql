CREATE TABLE IF NOT EXISTS creative_assets (
 id TEXT PRIMARY KEY,
 title TEXT NOT NULL,
 category TEXT NOT NULL CHECK(category IN ('brand','cover','poster','template','raw','example','editable','motion','document')),
 description TEXT NOT NULL DEFAULT '',
 source_url TEXT NOT NULL,
 preview_url TEXT,
 provenance TEXT NOT NULL DEFAULT '',
 rights_status TEXT NOT NULL DEFAULT 'unknown' CHECK(rights_status IN ('unknown','cleared','restricted')),
 visibility TEXT NOT NULL DEFAULT 'internal' CHECK(visibility IN ('internal','public')),
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','approved','archived')),
 prompt_id TEXT REFERENCES prompts(id),
 version INTEGER NOT NULL DEFAULT 1 CHECK(version>0),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CHECK(visibility!='public' OR (status='approved' AND rights_status='cleared'))
);
CREATE INDEX IF NOT EXISTS creative_assets_lookup ON creative_assets(visibility,status,category);
CREATE INDEX IF NOT EXISTS creative_assets_prompt ON creative_assets(prompt_id);
CREATE TABLE IF NOT EXISTS creative_asset_history (
 asset_id TEXT NOT NULL REFERENCES creative_assets(id),
 version INTEGER NOT NULL,
 snapshot TEXT NOT NULL CHECK(json_valid(snapshot)),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(asset_id,version)
);
