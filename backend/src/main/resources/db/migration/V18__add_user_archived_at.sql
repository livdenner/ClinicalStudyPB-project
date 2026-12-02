ALTER TABLE users
    ADD COLUMN archived_at TIMESTAMPTZ;

ALTER TABLE users
    ADD CONSTRAINT ck_users_archived_participant_pending
        CHECK (archived_at IS NULL
            OR (role = 'PARTICIPANT' AND active = FALSE AND activation_pending = TRUE));

CREATE INDEX ix_users_role_name_id
    ON users (role, LOWER(name), id);
