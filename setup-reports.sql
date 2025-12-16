-- Use the database
USE inventory_management;

-- Create sales table if not exists
CREATE TABLE IF NOT EXISTS sales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  itemId INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  wholesalerId INT NOT NULL,
  date DATETIME NOT NULL,
  FOREIGN KEY (itemId) REFERENCES inventory_items(id),
  FOREIGN KEY (wholesalerId) REFERENCES wholesalers(id)
);

-- Create bills table if not exists
CREATE TABLE IF NOT EXISTS bills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  total DECIMAL(10, 2) NOT NULL,
  amount_received DECIMAL(10, 2) NOT NULL,
  change_amount DECIMAL(10, 2) NOT NULL,
  date DATETIME NOT NULL
);

-- Create bill_items table if not exists
CREATE TABLE IF NOT EXISTS bill_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bill_id INT NOT NULL,
  item_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES inventory_items(id)
);

-- Add some sample data for testing
INSERT INTO sales (itemId, quantity, price, wholesalerId, date) 
SELECT 
  i.id,
  FLOOR(RAND() * 10) + 1,
  i.salePrice,
  i.wholesalerId,
  DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 30) DAY)
FROM inventory_items i
LIMIT 5;

-- Add some sample bills
INSERT INTO bills (total, amount_received, change_amount, date)
VALUES 
  (500.00, 1000.00, 500.00, DATE_SUB(NOW(), INTERVAL 1 DAY)),
  (750.00, 800.00, 50.00, DATE_SUB(NOW(), INTERVAL 2 DAY));

-- Add sample bill items
INSERT INTO bill_items (bill_id, item_id, quantity, price, total)
SELECT 
  1,
  i.id,
  2,
  i.salePrice,
  2 * i.salePrice
FROM inventory_items i
LIMIT 2;

INSERT INTO bill_items (bill_id, item_id, quantity, price, total)
SELECT 
  2,
  i.id,
  3,
  i.salePrice,
  3 * i.salePrice
FROM inventory_items i
LIMIT 3; 