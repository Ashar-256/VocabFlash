-- 01_schema.sql (MySQL Migration)

-- Set foreign key checks for dropping tables if they exist
SET FOREIGN_KEY_CHECKS = 0;

DROP VIEW IF EXISTS vw_student_topic_progress;
DROP VIEW IF EXISTS vw_student_progress;
DROP VIEW IF EXISTS vw_topic_cards;
DROP TABLE IF EXISTS REVIEW_LOG;
DROP TABLE IF EXISTS PROGRESS;
DROP TABLE IF EXISTS FLASHCARDS;
DROP TABLE IF EXISTS TOPICS;
DROP TABLE IF EXISTS USERS;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. USERS Table
CREATE TABLE USERS (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'student') NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. TOPICS Table
CREATE TABLE TOPICS (
    topic_id INT AUTO_INCREMENT PRIMARY KEY,
    topic_name VARCHAR(150) NOT NULL,
    subject VARCHAR(150),
    created_by INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES USERS(user_id) ON DELETE SET NULL
);

-- 3. FLASHCARDS Table
CREATE TABLE FLASHCARDS (
    card_id INT AUTO_INCREMENT PRIMARY KEY,
    topic_id INT NOT NULL,
    term VARCHAR(255) NOT NULL,
    part_of_speech VARCHAR(50),
    definition TEXT NOT NULL,
    example TEXT,
    synonyms TEXT,
    difficulty ENUM('easy', 'medium', 'hard') NOT NULL,
    FOREIGN KEY (topic_id) REFERENCES TOPICS(topic_id) ON DELETE CASCADE
);

-- 4. PROGRESS Table
CREATE TABLE PROGRESS (
    progress_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    card_id INT NOT NULL,
    status ENUM('not_started', 'in_progress', 'mastered') NOT NULL,
    last_reviewed DATETIME DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE,
    FOREIGN KEY (card_id) REFERENCES FLASHCARDS(card_id) ON DELETE CASCADE,
    UNIQUE(user_id, card_id)
);

-- 5. REVIEW_LOG Table
CREATE TABLE REVIEW_LOG (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    card_id INT NOT NULL,
    action ENUM('flipped', 'known', 'again') NOT NULL,
    reviewed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE,
    FOREIGN KEY (card_id) REFERENCES FLASHCARDS(card_id) ON DELETE CASCADE
);

-- Views

-- View: Topic details with flashcard counts
CREATE VIEW vw_topic_cards AS
SELECT 
    t.topic_id, 
    t.topic_name, 
    t.subject, 
    u.username AS created_by_username,
    COUNT(f.card_id) AS flashcard_count
FROM TOPICS t
LEFT JOIN USERS u ON t.created_by = u.user_id
LEFT JOIN FLASHCARDS f ON t.topic_id = f.topic_id
GROUP BY t.topic_id, t.topic_name, t.subject, u.username;

-- View: per-user mastered/in-progress/not-started counts
CREATE VIEW vw_student_progress AS
SELECT 
    u.user_id, 
    u.username,
    SUM(CASE WHEN p.status = 'mastered' THEN 1 ELSE 0 END) AS mastered_count,
    SUM(CASE WHEN p.status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_count,
    SUM(CASE WHEN p.status = 'not_started' THEN 1 ELSE 0 END) AS not_started_count
FROM USERS u
LEFT JOIN PROGRESS p ON u.user_id = p.user_id
WHERE u.role = 'student'
GROUP BY u.user_id, u.username;

-- View: per-student, per-topic progress breakdown
CREATE VIEW vw_student_topic_progress AS
SELECT 
    u.user_id,
    u.username,
    t.topic_name,
    SUM(CASE WHEN p.status = 'mastered' THEN 1 ELSE 0 END) AS mastered_count,
    SUM(CASE WHEN p.status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_count,
    SUM(CASE WHEN p.status = 'not_started' THEN 1 ELSE 0 END) AS not_started_count,
    COUNT(f.card_id) AS total_cards
FROM USERS u
JOIN PROGRESS p ON u.user_id = p.user_id
JOIN FLASHCARDS f ON p.card_id = f.card_id
JOIN TOPICS t ON f.topic_id = t.topic_id
WHERE u.role = 'student'
GROUP BY u.user_id, u.username, t.topic_id, t.topic_name;
