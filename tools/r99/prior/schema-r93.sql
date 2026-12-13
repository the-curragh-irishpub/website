-- New isolated database only, applied after schema-r92.sql.
CREATE TABLE drafts (
 id TEXT PRIMARY KEY,
 revision TEXT NOT NULL REFERENCES revisions(revision),
 creator TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('owner','ai')),
 review TEXT NOT NULL CHECK(json_valid(review)),
 digest TEXT NOT NULL CHECK(length(digest)=64),
 created INTEGER NOT NULL,
 expires INTEGER NOT NULL CHECK(expires>created)
);
CREATE INDEX drafts_expiry ON drafts(expires);
CREATE INDEX drafts_created ON drafts(created);
CREATE TRIGGER drafts_no_update BEFORE UPDATE ON drafts BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER drafts_no_delete BEFORE DELETE ON drafts BEGIN SELECT RAISE(ABORT,'append only'); END;
