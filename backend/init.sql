 CREATE TABLE IF NOT EXISTS assets (
     id INT AUTO_INCREMENT PRIMARY KEY,
     cardno VARCHAR(100) NOT NULL UNIQUE,
     name VARCHAR(255) NOT NULL,
     category VARCHAR(100) NOT NULL,
     status ENUM('in_stock', 'in_use', 'under_repair', 'retired') NOT NULL DEFAULT 'in_stock',
     location VARCHAR(255) DEFAULT NULL,
     purchase_date DATE DEFAULT NULL,
     purchase_price DECIMAL(12,2) DEFAULT NULL,
     description TEXT DEFAULT NULL,
     image_paths JSON DEFAULT NULL,
     is_deleted TINYINT(1) NOT NULL DEFAULT 0,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
 ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
 CREATE TABLE IF NOT EXISTS settings (
     setting_key VARCHAR(255) PRIMARY KEY,
     setting_value TEXT NOT NULL,
     description TEXT DEFAULT NULL,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
 ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
 INSERT IGNORE INTO settings (setting_key, setting_value, description) VALUES
 ('upload_dir', 'uploads', 'Directory path for uploaded images'),
 ('page_size', '20', 'Default number of items per page');
