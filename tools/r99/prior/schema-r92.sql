-- Candidate only: do not apply to an existing or live database.
CREATE TABLE revisions (
  seq INTEGER PRIMARY KEY CHECK(seq >= 1),
  revision TEXT NOT NULL UNIQUE CHECK(length(revision)=64),
  parent TEXT UNIQUE REFERENCES revisions(revision),
  request_id TEXT NOT NULL UNIQUE,
  request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
  actor TEXT NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('seed','save','restore')),
  beer TEXT NOT NULL CHECK(json_valid(beer)),
  events TEXT NOT NULL CHECK(json_valid(events)),
  created_at TEXT NOT NULL,
  CHECK((seq=1 AND parent IS NULL AND action='seed') OR (seq>1 AND parent IS NOT NULL AND action IN ('save','restore')))
);
CREATE TRIGGER revisions_no_update BEFORE UPDATE ON revisions BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER revisions_no_delete BEFORE DELETE ON revisions BEGIN SELECT RAISE(ABORT,'append only'); END;
