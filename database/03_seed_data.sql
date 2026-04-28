-- 03_seed_data.sql (MySQL Migration)

-- 1. Create Users
INSERT INTO USERS (username, email, password_hash, role) 
VALUES 
('admin_user', 'admin@vocab.com', 'hashed_pw_dummy', 'admin'),
('student_one', 'student1@vocab.com', 'hashed_pw_dummy', 'student'),
('student_two', 'student2@vocab.com', 'hashed_pw_dummy', 'student');

-- 2. Create Topics (IDs will be 1, 2, 3)
INSERT INTO TOPICS (topic_name, subject, created_by) 
VALUES 
('GRE Advanced Vocabulary', 'English', 1),
('Beginner Spanish', 'Spanish', 1),
('Computer Science Terminology', 'Computer Science', 1);

-- 3. Create Flashcards 
INSERT INTO FLASHCARDS (topic_id, term, part_of_speech, definition, example, synonyms, difficulty)
VALUES 
(1, 'Ephemeral', 'Adjective', 'Lasting for a very short time.', 'Fashions are ephemeral; true style is timeless.', 'fleeting, transient, brief', 'hard'),
(1, 'Sycophant', 'Noun', 'A person who acts obsequiously toward someone important in order to gain advantage.', 'The king was surrounded by sycophants who agreed with everything he said.', 'yes-man, flatterer, minion', 'hard'),
(1, 'Ubiquitous', 'Adjective', 'Present, appearing, or found everywhere.', 'His ubiquitous influence was felt by all the family.', 'omnipresent, universal, everywhere', 'medium'),

(2, 'Hola', 'Interjection', 'Hello or Hi.', '¡Hola! ¿Cómo estás hoy?', 'buenas, saludos', 'easy'),
(2, 'Gracias', 'Interjection', 'Thank you.', 'Gracias por tu ayuda con el proyecto.', 'mil gracias', 'easy'),
(2, 'Por favor', 'Phrase', 'Please.', 'Un café, por favor.', 'se lo ruego', 'easy'),
(2, 'Adiós', 'Interjection', 'Goodbye.', '¡Adiós! Hasta la próxima.', 'chao, hasta luego', 'easy'),

(3, 'Polymorphism', 'Noun', 'The provision of a single interface to entities of different types or the use of a single symbol to represent multiple different types.', 'Polymorphism allows our code to be more flexible by overriding base class methods.', 'overloading, overriding', 'hard'),
(3, 'Recursion', 'Noun', 'A method of solving a computational problem where the solution depends on solutions to smaller instances of the same problem.', 'The factorial function is commonly written using recursion.', 'iteration, repetition', 'medium'),
(3, 'Abstraction', 'Noun', 'The process of removing or hiding complex implementation details to focus on the essential features of an object or system.', 'Through data abstraction, users only interact with a simplified interface.', 'simplification, encapsulation', 'medium');
