-- New isolated QA generation only; never apply to live R96.
CREATE TABLE qa_publications (
 seq INTEGER PRIMARY KEY CHECK(seq>=1),
 id TEXT NOT NULL UNIQUE CHECK(length(id)=64),
 revision TEXT NOT NULL REFERENCES revisions(revision),
 prior TEXT UNIQUE REFERENCES qa_publications(id),
 payload TEXT NOT NULL CHECK(json_valid(payload) AND length(CAST(payload AS BLOB))<=750000),
 fixed_sha TEXT NOT NULL CHECK(length(fixed_sha)=64),
 created_at TEXT NOT NULL,
 CHECK((seq=1 AND prior IS NULL) OR (seq>1 AND prior IS NOT NULL))
);
CREATE TRIGGER qa_publications_no_update BEFORE UPDATE ON qa_publications BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER qa_publications_no_delete BEFORE DELETE ON qa_publications BEGIN SELECT RAISE(ABORT,'append only'); END;
