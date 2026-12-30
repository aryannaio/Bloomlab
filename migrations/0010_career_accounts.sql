-- Reserved accounts only. Provision per environment outside the public repository.
CREATE TABLE career_accounts (
  address_hash TEXT PRIMARY KEY,
  team_id TEXT NOT NULL REFERENCES career_teams(id),
  seat TEXT NOT NULL CHECK (seat IN ('A','B')),
  display_name TEXT NOT NULL,
  setup_hash TEXT UNIQUE,
  expires_at INTEGER NOT NULL,
  proof_hash TEXT,
  wrapped_key TEXT,
  learner_id TEXT UNIQUE REFERENCES learners(learner_id),
  attempts INTEGER NOT NULL DEFAULT 0,
  window_at INTEGER NOT NULL DEFAULT 0,
  UNIQUE(team_id, seat)
);
CREATE TRIGGER attach_career_member AFTER UPDATE OF learner_id ON career_accounts
WHEN OLD.learner_id IS NULL AND NEW.learner_id IS NOT NULL
BEGIN
  INSERT INTO career_members(learner_id,team_id,seat,display_name)
  VALUES(NEW.learner_id,NEW.team_id,NEW.seat,NEW.display_name);
END;
