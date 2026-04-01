# Sơ đồ Cơ sở Dữ liệu - Mermaid Diagram

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o{ Attendance : "has many"
    User ||--o{ Class : "teaches (instructor)"
    User }o--o{ Class : "enrolled (student)"
    Class ||--o{ Attendance : "has many"
    Class ||--o{ AttendanceSession : "has many"
    User ||--o{ AttendanceSession : "creates (instructor)"

    User {
        ObjectId _id PK
        string name
        string email UK
        string password
        string studentId
        array faceDescriptor
        string faceImage
        string qrCode
        enum status "pending|approved|rejected"
        enum role "user|admin|instructor"
        date createdAt
        date updatedAt
    }

    Admin {
        ObjectId _id PK
        string username UK
        string password
        enum role "admin|instructor"
        date createdAt
        date updatedAt
    }

    Class {
        ObjectId _id PK
        string name
        string code UK
        string description
        string instructorId FK
        string instructorName
        array studentIds
        object schedule
        date createdAt
        date updatedAt
    }

    Attendance {
        ObjectId _id PK
        string userId FK
        string userName
        string classId FK
        string className
        enum method "face|qr"
        date timestamp
        string date
        string faceImage
        date createdAt
        date updatedAt
    }

    AttendanceSession {
        ObjectId _id PK
        string classId FK
        string className
        string instructorId FK
        string instructorName
        string qrCode UK
        string code UK
        enum status "active|expired|closed"
        date expiresAt
        date createdAt
        date updatedAt
    }
```

## Class Diagram

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +string name
        +string email
        +string password
        +string studentId
        +number[] faceDescriptor
        +string faceImage
        +string qrCode
        +enum status
        +enum role
        +Date createdAt
        +Date updatedAt
    }

    class Admin {
        +ObjectId _id
        +string username
        +string password
        +enum role
        +Date createdAt
        +Date updatedAt
    }

    class Class {
        +ObjectId _id
        +string name
        +string code
        +string description
        +string instructorId
        +string instructorName
        +string[] studentIds
        +object schedule
        +Date createdAt
        +Date updatedAt
    }

    class Attendance {
        +ObjectId _id
        +string userId
        +string userName
        +string classId
        +string className
        +enum method
        +Date timestamp
        +string date
        +string faceImage
        +Date createdAt
        +Date updatedAt
    }

    class AttendanceSession {
        +ObjectId _id
        +string classId
        +string className
        +string instructorId
        +string instructorName
        +string qrCode
        +string code
        +enum status
        +Date expiresAt
        +Date createdAt
        +Date updatedAt
    }

    User "1" --> "*" Attendance : creates
    User "1" --> "*" Class : teaches
    User "*" --> "*" Class : enrolled
    Class "1" --> "*" Attendance : has
    Class "1" --> "*" AttendanceSession : has
    User "1" --> "*" AttendanceSession : creates
```

## Database Schema Overview

```mermaid
graph TB
    subgraph "User Management"
        User[User Collection]
        Admin[Admin Collection]
    end

    subgraph "Class Management"
        Class[Class Collection]
    end

    subgraph "Attendance System"
        Attendance[Attendance Collection]
        AttendanceSession[AttendanceSession Collection]
    end

    User -->|userId| Attendance
    User -->|instructorId| Class
    User -->|studentIds| Class
    User -->|instructorId| AttendanceSession
    Class -->|classId| Attendance
    Class -->|classId| AttendanceSession

    style User fill:#e1f5ff
    style Admin fill:#fff4e1
    style Class fill:#e8f5e9
    style Attendance fill:#f3e5f5
    style AttendanceSession fill:#fce4ec
```

## Data Flow Diagram

```mermaid
flowchart TD
    A[User Registration] --> B[User Collection]
    B --> C{Status Check}
    C -->|Approved| D[User can login]
    C -->|Pending| E[Wait for approval]
    
    D --> F[Face Registration]
    F --> G[Update faceDescriptor & faceImage]
    
    D --> H[Class Enrollment]
    H --> I[Add to Class.studentIds]
    
    J[Instructor] --> K[Create Class]
    K --> L[Class Collection]
    
    J --> M[Create Attendance Session]
    M --> N[AttendanceSession Collection]
    N --> O[Generate QR Code & 5-digit Code]
    
    D --> P[Check-in Attendance]
    P --> Q{Method?}
    Q -->|Face| R[Face Recognition]
    Q -->|QR/Code| S[Validate Session]
    R --> T[Attendance Collection]
    S --> T
    
    T --> U[Save faceImage if face method]
    T --> V[Link to Class & User]
```

## Index Structure

```mermaid
graph LR
    subgraph "User Indexes"
        UI1[email: UNIQUE]
    end

    subgraph "Admin Indexes"
        AI1[username: UNIQUE]
    end

    subgraph "Class Indexes"
        CI1[code: UNIQUE]
    end

    subgraph "Attendance Indexes"
        ATI1[userId + date: COMPOSITE]
        ATI2[classId + date: COMPOSITE]
    end

    subgraph "AttendanceSession Indexes"
        ASI1[qrCode: UNIQUE]
        ASI2[code: UNIQUE]
        ASI3[status + expiresAt: COMPOSITE]
    end
```

