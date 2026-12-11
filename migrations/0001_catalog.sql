CREATE TABLE prompts (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('image','video')),
 prompt TEXT NOT NULL, examples TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(examples)),
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 version INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE prompt_history (
 id TEXT NOT NULL, version INTEGER NOT NULL, snapshot TEXT NOT NULL CHECK(json_valid(snapshot)),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(id,version)
);
CREATE INDEX prompts_status_category ON prompts(status,category);
