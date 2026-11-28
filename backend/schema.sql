CREATE DATABASE IF NOT EXISTS ai_smartcart;
USE ai_smartcart;

-- Users Table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    password_hash VARCHAR(255),
    role ENUM('customer', 'staff', 'admin') DEFAULT 'customer'
);

-- Branches Table
CREATE TABLE branches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- Products Table
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    price DECIMAL(10, 2) NOT NULL,
    comparison_group VARCHAR(100)
);

-- Inventory Table
CREATE TABLE inventory (
    branch_id INT,
    product_id INT,
    stock_quantity INT DEFAULT 0,
    PRIMARY KEY (branch_id, product_id),
    FOREIGN KEY (branch_id) REFERENCES branches(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Seed Initial Demo Branches
INSERT INTO branches (name) VALUES 
('Gazipur Main Branch'), ('Uttara Hub'), ('Gulshan Express'), ('Daffodil Smart Outlet');