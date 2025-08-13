# Resume Database Implementation

## Overview

This document describes the database implementation for storing resume data in the ResParser application.

## Current Implementation

The application uses a dual database approach:

1. **SQLite** for the Electron desktop application
2. **localStorage** as a fallback for browser environments or when SQLite is unavailable

This hybrid approach ensures data persistence across different environments while providing more robust storage for the desktop application.

### localStorage Implementation (Browser Fallback)

When running in a browser environment or if SQLite initialization fails, the application falls back to using `localStorage` for data persistence.

#### Data Structure

In the localStorage implementation, resumes are stored as JSON objects with the following structure:

```json
{
  "id": "unique-id",
  "filename": "resume.pdf",
  "full_name": "John Doe",
  "email": "john@example.com",
  "phone": "123-456-7890",
  "skills": ["JavaScript", "React", "Node.js"],
  "education": [
    {
      "institution": "University Name",
      "degree": "Bachelor's",
      "field": "Computer Science",
      "dates": "2015-2019"
    }
  ],
  "experience": [
    {
      "company": "Company Name",
      "position": "Software Developer",
      "dates": "2019-Present",
      "description": "Developed web applications using React and Node.js"
    }
  ],
  "match_score": {
    "overall": 85,
    "skills_match": 90,
    "education_match": 80,
    "experience_match": 85,
    "match_details": "Strong match in technical skills, good education background..."
  }
}
```

### Database Operations

The following operations are supported in both SQLite and localStorage implementations:

- **Save Resume**: Adds a new resume to the database with all related data (skills, education, experience, match scores)
- **Get All Resumes**: Retrieves all resumes, sorted by match score in descending order
- **Get Resume by ID**: Retrieves a specific resume with all its details
- **Search Resumes**: Searches resumes by name, email, skill, or minimum match score
- **Delete Resume**: Removes a resume and all its related data from the database
- **Close Database**: Properly closes the database connection (important for SQLite)

Each operation first checks if SQLite is available and initialized. If so, it uses SQLite; otherwise, it falls back to localStorage. This ensures consistent behavior across different environments.

## Database Implementations

### SQLite (for Electron)

The Electron version of the application uses SQLite, which provides:

- Persistent storage across application restarts
- Efficient querying and indexing
- Support for complex queries and relationships
- No need for a separate database server

The SQLite database is stored in the user's application data directory and includes the following tables:

- `resumes`: Stores basic resume information (id, filename, full_name, email, phone, created_at)
- `skills`: Stores unique skill names
- `resume_skills`: Junction table linking resumes to skills
- `education`: Stores education entries for each resume
- `experience`: Stores experience entries for each resume
- `match_scores`: Stores match score data for each resume

All tables use appropriate foreign key constraints to maintain data integrity.

### MySQL/PostgreSQL (for Server-based Deployment)

For a multi-user, server-based deployment, a client-server database like MySQL or PostgreSQL would offer:

- Concurrent access from multiple clients
- Advanced security features
- Better scalability for large datasets
- Robust backup and recovery options

### Implementation Details

The current SQLite implementation includes:

1. **Proper schema design** with tables for resumes, skills, education, experience, and match scores
2. **Transaction support** for data integrity when performing multi-table operations
3. **Error handling** with fallback to localStorage when SQLite operations fail
4. **Foreign key constraints** to maintain referential integrity
5. **Proper resource management** with explicit database closing

### Future Improvements

Potential future enhancements to the database implementation:

1. **Migration support** for schema updates as the application evolves
2. **Indexing** for improved query performance on large datasets
3. **Backup and restore** functionality for user data
4. **Data validation** at the database level
5. **Server-based database** option for multi-user deployments