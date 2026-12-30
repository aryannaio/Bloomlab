-- Additive only. Original learner records and device sessions stay intact.
CREATE TABLE career_teams (
  id TEXT PRIMARY KEY,
  start_date TEXT NOT NULL,
  invitation_hash TEXT UNIQUE,
  expires_at INTEGER
);
CREATE TABLE career_members (
  learner_id TEXT PRIMARY KEY REFERENCES learners(learner_id),
  team_id TEXT NOT NULL REFERENCES career_teams(id),
  seat TEXT NOT NULL CHECK (seat IN ('A','B')),
  display_name TEXT NOT NULL,
  UNIQUE (team_id,seat)
);
CREATE TABLE career_entries (
  team_id TEXT NOT NULL REFERENCES career_teams(id),
  owner TEXT NOT NULL,
  field TEXT NOT NULL,
  value TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (team_id,owner,field)
);
