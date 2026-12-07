-- ORM モデル（api/src/features/histories/domain/models.py）と揃えること
CREATE TABLE histories (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  user_name TEXT NOT NULL,
  attempt INTEGER NOT NULL,
  trick TEXT NOT NULL,
  hand TEXT NOT NULL,
  player TEXT,
  total_score REAL NOT NULL,
  score REAL NOT NULL,
  loop_count INTEGER NOT NULL,
  stable_loop INTEGER,
  pro_distance_mean REAL,
  loop_mean_duration REAL,
  loop_std_duration REAL,
  snap_median REAL,
  snap_std REAL,
  type TEXT NOT NULL,
  comments_json TEXT NOT NULL,
  charts_key TEXT NOT NULL,
  samples_key TEXT NOT NULL,
  video_key TEXT,
  video_content_type TEXT,
  UNIQUE (user_name, trick, attempt)
);

CREATE INDEX idx_histories_created_at ON histories (created_at);
