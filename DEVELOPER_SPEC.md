# ResParser AI - Developer Specification Document

## 1. Introduction

This document provides a detailed technical specification for the ResParser AI application, covering its architecture, technology stack, data models, and implementation details. It is intended for developers involved in the design, development, and maintenance of the application.

## 2. Architecture

ResParser AI is an Electron-based desktop application, following a multi-process architecture typical of Electron applications:

- **Main Process:** Manages native desktop functionalities, window creation, system interactions, and background tasks. It handles database initialization and communication with the renderer process.
- **Renderer Process:** Runs the user interface (UI) and handles user interactions. It communicates with the main process for data persistence and other backend operations.

### 2.1 Technology Stack

- **Frontend:** React.js (with Vite for fast development and bundling)
- **Styling:** Tailwind CSS
- **Desktop Framework:** Electron
- **Database:** 
    - **SQLite:** For persistent storage in Electron environments (using `better-sqlite3`).
    - **localStorage:** As a fallback for browser environments (development/web preview).
- **Routing:** React Router DOM (using `HashRouter` for Electron compatibility).
- **Resume Parsing/LLM Integration:** Custom utility functions leveraging external LLM APIs or local LLM models (e.g., Ollama).
- **PDF Handling:** `pdf.js` for PDF parsing.

## 3. Data Model

The application uses a relational database schema (SQLite) to store resume data. The primary tables and their relationships are as follows:

### 3.1 `resumes` Table
- `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
- `name` (TEXT NOT NULL)
- `email` (TEXT)
- `phone` (TEXT)
- `linkedin` (TEXT)
- `github` (TEXT)
- `portfolio` (TEXT)
- `summary` (TEXT)
- `raw_text` (TEXT) - Stores the full extracted text of the resume.
- `file_path` (TEXT) - Original file path of the resume.
- `upload_date` (TEXT) - ISO 8601 format.

### 3.2 `skills` Table
- `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
- `name` (TEXT NOT NULL UNIQUE)

### 3.3 `resume_skills` Table (Junction Table)
- `resume_id` (INTEGER NOT NULL)
- `skill_id` (INTEGER NOT NULL)
- `PRIMARY KEY (resume_id, skill_id)`
- `FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE`
- `FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE`

### 3.4 `education` Table
- `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
- `resume_id` (INTEGER NOT NULL)
- `institution` (TEXT)
- `degree` (TEXT)
- `major` (TEXT)
- `start_date` (TEXT)
- `end_date` (TEXT)
- `FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE`

### 3.5 `experience` Table
- `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
- `resume_id` (INTEGER NOT NULL)
- `company` (TEXT)
- `title` (TEXT)
- `start_date` (TEXT)
- `end_date` (TEXT)
- `description` (TEXT)
- `FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE`

### 3.6 `match_scores` Table
- `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
- `resume_id` (INTEGER NOT NULL)
- `job_description_hash` (TEXT NOT NULL) - Hash of the JD for uniqueness.
- `score` (REAL) - Match score.
- `explanation` (TEXT)
- `match_date` (TEXT) - ISO 8601 format.
- `FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE`

## 4. Modules and Components

### 4.1 Main Process (`electron/main.ts`)
- **`createWindow()`:** Initializes the Electron browser window.
- **`initElectronDatabase()`:** Initializes the SQLite database connection and creates tables if they don't exist. This function is called once when the application starts.
- **IPC Handlers:** Sets up Inter-Process Communication (IPC) listeners for renderer process requests (e.g., `saveResume`, `getAllResumes`, `getResumeById`, `searchResumes`, `deleteResume`, `closeDatabase`).

### 4.2 Renderer Process (`src/App.jsx`, `src/main.jsx`, `src/components/*`, `src/pages/*`)
- **`App.jsx`:** Main application component, sets up routing using `HashRouter`.
- **`Home.jsx`:** Landing page, likely contains input forms for JD and resume parsing.
- **`ResumeDatabase.jsx`:** Displays the list of resumes and handles search/filter operations.
- **`FolderInput.jsx`:** Component for handling folder input and initiating batch resume parsing.
- **`ResumeList.jsx`:** Displays individual resume summaries.
- **`Modal.jsx`, `Loader.jsx`, `ModernProgressBar.jsx`:** UI components for user feedback.

### 4.3 Utility Functions (`src/utils/*`)
- **`database.js`:** 
    - Centralized module for all database operations.
    - Dynamically imports `better-sqlite3`, `path`, `fs` only in Electron environment.
    - Provides `initializeDatabase`, `createTables`, `saveResume`, `getAllResumes`, `getResumeById`, `searchResumes`, `deleteResume`, `closeDatabase` functions.
    - Implements dual logic: SQLite for Electron, `localStorage` for browser fallback.
    - Uses SQL transactions for multi-table operations (e.g., `saveResume`, `deleteResume`).
- **`pdfParserWithLLM.js`:** Handles PDF parsing and integrates with LLM for data extraction.
- **`jdMatcher.js`:** Contains logic for matching resumes against job descriptions using LLM.
- **`ollamaSetup.js`:** Manages Ollama (local LLM) setup and interaction.

## 5. Key Implementation Details

### 5.1 Database Initialization and Access
- The `database.js` module checks for the Electron environment (`window.process && window.process.type === 'renderer'`).
- In Electron, it determines the appropriate data directory using `app.getPath('userData')` and initializes SQLite.
- Database operations are exposed via IPC from the main process to the renderer process.

### 5.2 Resume Saving Logic (`saveResume` in `database.js`)
- When saving a resume:
    1. Starts a SQLite transaction.
    2. Inserts/updates the main `resumes` table.
    3. Processes skills: Inserts new skills into the `skills` table (if not exists) and links them via `resume_skills`.
    4. Inserts education, experience, and match scores into their respective tables, linking them to the `resume_id`.
    5. Commits the transaction. If any step fails, the transaction is rolled back.

### 5.3 Resume Retrieval Logic (`getAllResumes`, `getResumeById` in `database.js`)
- Uses SQL `JOIN` operations across `resumes`, `skills`, `resume_skills`, `education`, `experience`, and `match_scores` tables to reconstruct the full resume object.
- Handles potential errors during database queries and falls back to `localStorage` if SQLite operations fail (primarily for development/debugging).

### 5.4 Search Logic (`searchResumes` in `database.js`)
- Constructs dynamic SQL queries based on provided search criteria (name, email, skills, minScore).
- Utilizes `LIKE` operator for text-based searches and `INNER JOIN` for skill-based filtering.
- Retrieves full resume details for matched IDs using `getResumeById`.

### 5.5 Routing
- `HashRouter` is used in `src/App.jsx` to ensure compatibility with Electron's file-based URL loading in production builds. This prevents issues with direct file path routing.

### 5.6 Build Process
- **Vite:** Used for bundling the React frontend.
- **Electron Builder:** Used for packaging the Electron application into distributable executables (e.g., `.exe` for Windows).
- **`npm run dev`:** Starts the Vite development server and Electron in development mode.
- **`npm run build`:** Builds the React frontend for production and then packages the Electron application.

## 6. Development Environment Setup

1. **Clone the repository:** `git clone [repository_url]`
2. **Navigate to the project directory:** `cd ResParser-Copy`
3. **Install dependencies:** `npm install`
4. **Run in development mode:** `npm run dev`
5. **Build for production:** `npm run build`

## 7. Testing

- **Unit Tests:** (To be implemented) For individual utility functions and components.
- **Integration Tests:** (To be implemented) For database operations and LLM integrations.
- **End-to-End Tests:** Manual testing of UI flows and core functionalities in both development and production builds.

## 8. Future Considerations

- **Error Logging:** Implement a robust logging mechanism for both main and renderer processes.
- **Performance Optimization:** Further optimize database queries and LLM interactions.
- **UI/UX Enhancements:** Improve user experience based on feedback.
- **Cross-Platform Compatibility:** Extend support to macOS and Linux.
- **Automated Testing:** Implement comprehensive unit, integration, and E2E tests.