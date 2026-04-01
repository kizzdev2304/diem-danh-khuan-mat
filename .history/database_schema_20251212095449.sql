-- Database Schema for Attendance System
-- SQL representation (for reference, actual database is MongoDB)

-- Note: This is a conceptual representation
-- Actual implementation uses MongoDB with Mongoose ODM

-- ============================================
-- Collection: User
-- ============================================
CREATE TABLE IF NOT EXISTS User (
    _id VARCHAR(24) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255),
    studentId VARCHAR(50),
    faceDescriptor TEXT, -- JSON array of 128 numbers
    faceImage TEXT, -- Base64 encoded image
    qrCode VARCHAR(255),
    status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    role ENUM('user', 'admin', 'instructor') NOT NULL DEFAULT 'user',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email)
);

-- ============================================
-- Collection: Admin
-- ============================================
CREATE TABLE IF NOT EXISTS Admin (
    _id VARCHAR(24) PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'instructor') NOT NULL DEFAULT 'admin',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_username (username)
);

-- ============================================
-- Collection: Class
-- ============================================
CREATE TABLE IF NOT EXISTS Class (
    _id VARCHAR(24) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    instructorId VARCHAR(24) NOT NULL,
    instructorName VARCHAR(255) NOT NULL,
    studentIds TEXT, -- JSON array of user IDs
    schedule TEXT, -- JSON object: {dayOfWeek, startTime, endTime, room}
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_code (code),
    INDEX idx_instructorId (instructorId),
    FOREIGN KEY (instructorId) REFERENCES User(_id) ON DELETE RESTRICT
);

-- ============================================
-- Collection: Attendance
-- ============================================
CREATE TABLE IF NOT EXISTS Attendance (
    _id VARCHAR(24) PRIMARY KEY,
    userId VARCHAR(24) NOT NULL,
    userName VARCHAR(255) NOT NULL,
    classId VARCHAR(24),
    className VARCHAR(255),
    method ENUM('face', 'qr') NOT NULL,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    date VARCHAR(10) NOT NULL, -- YYYY-MM-DD format
    faceImage TEXT, -- Base64 encoded image at attendance time
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_userId (userId),
    INDEX idx_classId (classId),
    INDEX idx_date (date),
    INDEX idx_userId_date (userId, date),
    INDEX idx_classId_date (classId, date),
    FOREIGN KEY (userId) REFERENCES User(_id) ON DELETE CASCADE,
    FOREIGN KEY (classId) REFERENCES Class(_id) ON DELETE SET NULL
);

-- ============================================
-- Collection: AttendanceSession
-- ============================================
CREATE TABLE IF NOT EXISTS AttendanceSession (
    _id VARCHAR(24) PRIMARY KEY,
    classId VARCHAR(24) NOT NULL,
    className VARCHAR(255) NOT NULL,
    instructorId VARCHAR(24) NOT NULL,
    instructorName VARCHAR(255) NOT NULL,
    qrCode VARCHAR(255) NOT NULL UNIQUE,
    code VARCHAR(5) NOT NULL UNIQUE,
    status ENUM('active', 'expired', 'closed') NOT NULL DEFAULT 'active',
    expiresAt TIMESTAMP NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_qrCode (qrCode),
    INDEX idx_code (code),
    INDEX idx_status_expiresAt (status, expiresAt),
    FOREIGN KEY (classId) REFERENCES Class(_id) ON DELETE CASCADE,
    FOREIGN KEY (instructorId) REFERENCES User(_id) ON DELETE RESTRICT
);

