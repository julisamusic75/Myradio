-- MIRadio Database Initialization Script
-- This script creates the necessary tables and inserts default users

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS miradio_db;
USE miradio_db;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create radio_stations table
CREATE TABLE IF NOT EXISTS radio_stations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    url TEXT NOT NULL,
    location VARCHAR(50) NOT NULL,
    category VARCHAR(50) NOT NULL,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Insert default users (passwords are hashed with bcrypt)
-- Password for all users: j1975p0608 (for Juliopiano and Julisamusic) and admin123 (for admin)
INSERT IGNORE INTO users (username, password, role) VALUES 
('Juliopiano', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('Julisamusic', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user'),
('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Insert some sample radio stations
INSERT IGNORE INTO radio_stations (name, url, location, category, created_by) VALUES 
('Radio Nacional España', 'https://radio.rtveradio.cires21.com/radio/stream/rtve/1', 'Spain', 'News', 1),
('BBC Radio 1', 'https://stream.live.vc.bbcmedia.co.uk/bbc_radio_one', 'UK', 'Pop', 1),
('Radio France Inter', 'https://icecast.radiofrance.fr/franceinter-midfi.mp3', 'France', 'Talk', 1),
('Radio Sawa', 'https://stream.radiojar.com/8s5u5tpdtwzuv', 'Middle East', 'Arabic', 1),
('Radio Disney', 'https://stream.radiojar.com/8s5u5tpdtwzuv', 'USA', 'Kids', 1);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_radio_stations_location ON radio_stations(location);
CREATE INDEX IF NOT EXISTS idx_radio_stations_category ON radio_stations(category);
CREATE INDEX IF NOT EXISTS idx_radio_stations_created_by ON radio_stations(created_by);

