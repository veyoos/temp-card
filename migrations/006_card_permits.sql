-- Back up the database and apply earlier migrations first. Run once.
-- NULL means a legacy card that predates permit collection.
ALTER TABLE cards
  ADD COLUMN permit_type ENUM('arat','manual') DEFAULT NULL,
  ADD COLUMN permit_request_number VARCHAR(150) DEFAULT NULL,
  ADD COLUMN permit_image MEDIUMBLOB DEFAULT NULL,
  ADD COLUMN permit_image_mime VARCHAR(30) DEFAULT NULL;
