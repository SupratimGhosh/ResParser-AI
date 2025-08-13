# Resume Parser and Matcher

This project provides a system for parsing resumes, storing them in a structured database, and matching them against job descriptions. It consists of a React-based frontend and a Python Flask backend.

## Initial Requirements

To run this project, you will need the following:

- **Node.js and npm (or Yarn)**: For the frontend application.
  - Node.js (LTS version recommended)
  - npm (usually comes with Node.js) or Yarn
- **Python 3.x**: For the backend server.
  - Python 3.8 or higher recommended.
- **Git**: For cloning the repository.

## System Configuration

### Hardware Requirements

For optimal performance with Ollama, your system should meet these minimum specifications:

-   **GPU**: NVIDIA GPU with CUDA support (recommended)
-   **RAM**: Minimum 5GB free memory
-   **Storage**: Minimum 10GB free disk space

### Frontend Dependencies

The frontend is built with React and Vite. All dependencies are listed in `package.json`.

### Backend Dependencies

The backend is built with Flask and uses `sqlite3` for the database. The required Python packages are:

-   `Flask`
-   `Flask-CORS`

These dependencies can be installed using `pip`.

### Ollama Installation

Ollama is required for certain AI features. Follow these steps to install:

1.  Download Ollama from the [official website](https://ollama.ai/)
2.  Install the appropriate version for your operating system
3.  Run the following command to verify installation:

```bash
ollama --version
```
4.  Pull the required model (e.g., mistral):

```bash
ollama pull mistral:latest
```

## Steps to Use the Project

Follow these steps to set up and run the project:

### 1. Clone the Repository

```bash
git clone <repository_url>
cd ResParser
```

### 2. Set up the Backend

a. **Navigate to the backend directory:**

```bash
cd backend
```

b. **Create a Python virtual environment (recommended):**

```bash
python -m venv venv
```

c. **Activate the virtual environment:**

    -   **On Windows:**

        ```bash
        .\venv\Scripts\activate
        ```

    -   **On macOS/Linux:**

        ```bash
        source venv/bin/activate
        ```

d. **Install backend dependencies:**

```bash
pip install Flask Flask-CORS
```

e. **Run the Flask backend server:**

```bash
python server.py
```

    The backend server should start on `http://127.0.0.1:5000`.

### 3. Set up the Frontend

a. **Open a new terminal and navigate to the project root directory:**

```bash
cd ..
```

b. **Install frontend dependencies:**

```bash
npm install
# or yarn install
```

c. **Run the React development server:**

```bash
npm run dev
# or yarn dev
```

    The frontend application should open in your browser, typically at `http://localhost:5174/`.

### 4. Using the Application

- **Upload Resumes:** Use the "Folder Input" component to upload a folder containing resume files. The backend will parse and store the structured resume data in an SQLite database within a folder named after your uploaded folder.
- **View Resumes:** The "Resume Database" component will display the list of stored resumes.
- **Search and Filter:** You can search and filter resumes based on various criteria.
- **Delete Resumes:** Resumes can be deleted from the database via the UI.

## Project Structure

- `backend/`: Contains the Python Flask server and SQLite database files.
  - `server.py`: The main Flask application.
  - `resumes_db/`: Directory where resume databases are stored, organized by folder name.
- `src/`: Contains the React frontend application.
  - `components/`: React components for UI elements.
  - `pages/`: Main application pages.
  - `utils/`: Utility functions for parsing and matching.
- `public/`: Static assets.
- `index.html`: Main HTML file.
- `package.json`: Frontend dependencies and scripts.
- `electron/`: Electron-related files for desktop application packaging.
