-- Drop database if exists and create new one
DROP DATABASE IF EXISTS inventory_management;
CREATE DATABASE inventory_management;

-- Use the database
USE inventory_management;

-- Create wholesalers table
CREATE TABLE wholesalers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

-- Create inventory_items table
CREATE TABLE inventory_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  wholesalePrice DECIMAL(10, 2) NOT NULL,
  salePrice DECIMAL(10, 2) NOT NULL,
  wholesalerId INT NOT NULL,
  FOREIGN KEY (wholesalerId) REFERENCES wholesalers(id)
);

-- Create sales table
CREATE TABLE sales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  itemId INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  wholesalerId INT NOT NULL,
  date DATETIME NOT NULL,
  FOREIGN KEY (itemId) REFERENCES inventory_items(id),
  FOREIGN KEY (wholesalerId) REFERENCES wholesalers(id)
);

-- Create bills table
CREATE TABLE bills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  total DECIMAL(10, 2) NOT NULL,
  amount_received DECIMAL(10, 2) NOT NULL,
  change_amount DECIMAL(10, 2) NOT NULL,
  date DATETIME NOT NULL
);

-- Create bill_items table
CREATE TABLE bill_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bill_id INT NOT NULL,
  item_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES inventory_items(id)
);

-- Insert sample wholesalers
INSERT INTO wholesalers (name) VALUES 
('ABC Distributors'),
('XYZ Suppliers'),
('Global Traders');

-- Insert sample inventory items
INSERT INTO inventory_items (name, stock, wholesalePrice, salePrice, wholesalerId) VALUES 
('Item 1', 100, 80.00, 100.00, 1),
('Item 2', 150, 120.00, 150.00, 2),
('Item 3', 200, 160.00, 200.00, 3); 