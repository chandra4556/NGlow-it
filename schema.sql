-- SQL Schema for NGlow Energy Industries Solar Portal
-- Target: MySQL 8.0+

CREATE DATABASE IF NOT EXISTS solar_portal;
USE solar_portal;

-- Leads Table
CREATE TABLE IF NOT EXISTS leads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    location TEXT,
    status VARCHAR(50) DEFAULT 'New',
    source VARCHAR(100),
    budget VARCHAR(100),
    area VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inventory Table
CREATE TABLE IF NOT EXISTS inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    quantity INT DEFAULT 0,
    min_stock INT DEFAULT 5,
    unit VARCHAR(20) DEFAULT 'pcs',
    price DECIMAL(10, 2),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Projects Table
CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    customer_name VARCHAR(255),
    capacity VARCHAR(50),
    status VARCHAR(50) DEFAULT 'Planning',
    progress INT DEFAULT 0,
    start_date DATE,
    end_date DATE,
    assigned_to VARCHAR(255),
    lead_id INT,
    FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE SET NULL
);

-- Invoices Table
CREATE TABLE IF NOT EXISTS invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    project_id INT,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

-- Seed Initial Data
INSERT INTO leads (name, email, phone, location, status, source, budget, area) 
VALUES ('Rajana Jaya Chandra', 'jaya.chandra@student.manavrachna.edu', '9182185589', '23-49 Peenaripalem, Narsipatnam, Visakhapatnam, AP', 'New', 'System Import', '3-5 Lakhs', '1200');

INSERT INTO inventory (item_name, category, quantity, price) VALUES 
('Tata 550W Module', 'Panels', 40, 15500.00),
('Luminous 3kW Inverter', 'Inverters', 5, 32000.00),
('Solar DCDB 5kW', 'DCDB', 15, 5500.00),
('Polycab DC Cable (90m)', 'Cables', 5, 7200.00);
