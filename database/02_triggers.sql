-- 02_triggers.sql (MySQL Migration)
-- Note: Statements are separated by ;; to allow Node.js to parse them easily.

DROP TRIGGER IF EXISTS trg_check_term;;

CREATE TRIGGER trg_check_term
BEFORE INSERT ON FLASHCARDS
FOR EACH ROW
BEGIN
    IF NEW.term IS NULL OR TRIM(NEW.term) = '' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Flashcard term cannot be empty.';
    END IF;
END;;

DROP TRIGGER IF EXISTS trg_init_progress;;

CREATE TRIGGER trg_init_progress
AFTER INSERT ON USERS
FOR EACH ROW
BEGIN
    IF NEW.role = 'student' THEN
        INSERT INTO PROGRESS (user_id, card_id, status)
        SELECT NEW.user_id, card_id, 'not_started' FROM FLASHCARDS;
    END IF;
END;;

DROP TRIGGER IF EXISTS trg_new_flashcard;;

CREATE TRIGGER trg_new_flashcard
AFTER INSERT ON FLASHCARDS
FOR EACH ROW
BEGIN
    INSERT INTO PROGRESS (user_id, card_id, status)
    SELECT user_id, NEW.card_id, 'not_started' FROM USERS WHERE role = 'student';
END;;

DROP TRIGGER IF EXISTS trg_log_progress_update;;

CREATE TRIGGER trg_log_progress_update
AFTER UPDATE ON PROGRESS
FOR EACH ROW
BEGIN
    IF NEW.status != OLD.status THEN
        INSERT INTO REVIEW_LOG (user_id, card_id, action, reviewed_at)
        VALUES (
            NEW.user_id, 
            NEW.card_id, 
            IF(NEW.status = 'mastered', 'known', 'again'), 
            CURRENT_TIMESTAMP
        );
    END IF;
END;;
