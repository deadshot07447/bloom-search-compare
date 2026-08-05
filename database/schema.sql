-- ====================================================================
-- Database Schema for Bloom Filter Email Lookup Simulator
-- MySQL 8.x
-- ====================================================================

CREATE DATABASE IF NOT EXISTS `bloom_filter_demo`
    DEFAULT CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `bloom_filter_demo`;

-- --------------------------------------------------------------------
-- Table: emails
-- Stores unique email addresses for the simulation
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `emails` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- Stored Procedure: SeedRandomEmails
-- Generates N unique random emails directly inside MySQL (e.g. CALL SeedRandomEmails(100000);)
-- --------------------------------------------------------------------
DROP PROCEDURE IF EXISTS `SeedRandomEmails`;

DELIMITER $$
CREATE PROCEDURE `SeedRandomEmails`(IN target_count INT)
BEGIN
    DECLARE i INT DEFAULT 0;
    DECLARE batch_size INT DEFAULT 5000;
    DECLARE random_first VARCHAR(50);
    DECLARE random_last VARCHAR(50);
    DECLARE random_domain VARCHAR(50);
    DECLARE random_num INT;
    
    -- Optimize bulk insert performance
    SET autocommit = 0;
    SET unique_checks = 0;
    SET foreign_key_checks = 0;

    WHILE i < target_count DO
        START TRANSACTION;
        
        SET @batch_counter = 0;
        WHILE @batch_counter < batch_size AND i < target_count DO
            SET random_first = ELT(1 + FLOOR(RAND() * 20), 
                'alex', 'emma', 'noah', 'olivia', 'liam', 'ava', 'james', 'sophia', 
                'benjamin', 'amelia', 'lucas', 'mia', 'henry', 'harper', 'daniel', 
                'emily', 'samuel', 'ella', 'david', 'john');
                
            SET random_last = ELT(1 + FLOOR(RAND() * 20), 
                'smith', 'johnson', 'williams', 'brown', 'jones', 'garcia', 'miller', 
                'davis', 'rodriguez', 'martinez', 'hernandez', 'lopez', 'gonzalez', 
                'wilson', 'anderson', 'thomas', 'taylor', 'moore', 'jackson', 'lee');
                
            SET random_num = FLOOR(RAND() * 90000000) + 10000000;
            
            INSERT IGNORE INTO `emails` (`email`) 
            VALUES (CONCAT(random_first, '.', random_last, random_num, '@gmail.com'));
            
            SET @batch_counter = @batch_counter + 1;
            SET i = i + 1;
        END WHILE;
        
        COMMIT;
    END WHILE;

    -- Re-enable constraints
    SET autocommit = 1;
    SET unique_checks = 1;
    SET foreign_key_checks = 1;
    
    SELECT COUNT(*) AS total_emails_in_database FROM `emails`;
END$$
DELIMITER ;

