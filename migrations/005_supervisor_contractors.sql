-- Back up the database first; run once after migrations 001–004.
-- Existing contractor names are preserved as sub-contractors under «نامشخص».
ALTER TABLE users MODIFY role ENUM('admin','supervisor','user','operator') NOT NULL;
CREATE TABLE main_contractors (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL UNIQUE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO main_contractors(name) VALUES ('نامشخص');
ALTER TABLE contractors ENGINE=InnoDB;
ALTER TABLE contractors ADD COLUMN parent_id INT DEFAULT NULL;
UPDATE contractors SET parent_id=(SELECT id FROM main_contractors WHERE name='نامشخص');
ALTER TABLE contractors MODIFY parent_id INT NOT NULL, DROP INDEX name, ADD UNIQUE KEY contractor_parent_name (parent_id,name), ADD CONSTRAINT fk_contractor_parent FOREIGN KEY (parent_id) REFERENCES main_contractors(id);
