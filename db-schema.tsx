/*
This file contains the SQL schema for the MySQL database.
You can use this to create the necessary tables in your MySQL database.

CREATE TABLE wholesalers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

CREATE TABLE inventory_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  wholesalePrice DECIMAL(10, 2) NOT NULL,
  salePrice DECIMAL(10, 2) NOT NULL,
  wholesalerId INT NOT NULL,
  FOREIGN KEY (wholesalerId) REFERENCES wholesalers(id)
);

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

-- Insert some sample wholesalers
INSERT INTO wholesalers (name) VALUES ('ABC Distributors');
INSERT INTO wholesalers (name) VALUES ('XYZ Suppliers');
INSERT INTO wholesalers (name) VALUES ('Global Traders');
*/

