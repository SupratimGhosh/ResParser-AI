import os
import sqlite3
import os
import json
import shutil
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

DATABASE_DIR = os.path.join(os.getcwd(), 'resumes_db')

def get_db_connection(db_path):
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

def init_db(db_path):
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    conn = get_db_connection(db_path)
    conn.execute('''
        CREATE TABLE IF NOT EXISTS resumes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            folder TEXT NOT NULL,
            full_name TEXT,
            email TEXT,
            phone TEXT,
            linkedin TEXT,
            github TEXT,
            skills TEXT, -- Stored as JSON string
            education TEXT, -- Stored as JSON string
            experience TEXT, -- Stored as JSON string
            projects TEXT, -- Stored as JSON string
            awards TEXT, -- Stored as JSON string
            certifications TEXT, -- Stored as JSON string
            summary TEXT,
            match_score_overall REAL,
            match_score_details TEXT -- Stored as JSON string
        )
    ''')
    conn.commit()
    conn.close()

@app.route('/resume', methods=['POST'])
def save_resume():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Invalid JSON data'}), 400

    filename = data.get('filename')
    folder_name = data.get('folder', 'default')
    resume_json_data = data.get('data')

    if not filename or not resume_json_data:
        return jsonify({'error': 'Filename and resume data are required'}), 400

    db_path = os.path.join(DATABASE_DIR, folder_name, 'resumes.db')
    init_db(db_path)

    try:
        conn = get_db_connection(db_path)
        cursor = conn.cursor()

        # Parse and extract data from the incoming JSON
        full_name = resume_json_data.get('full_name')
        email = resume_json_data.get('email')
        phone = resume_json_data.get('phone')
        linkedin = resume_json_data.get('linkedin')
        github = resume_json_data.get('github')
        skills = json.dumps(resume_json_data.get('skills')) if resume_json_data.get('skills') else None
        education = json.dumps(resume_json_data.get('education')) if resume_json_data.get('education') else None
        experience = json.dumps(resume_json_data.get('experience')) if resume_json_data.get('experience') else None
        projects = json.dumps(resume_json_data.get('projects')) if resume_json_data.get('projects') else None
        awards = json.dumps(resume_json_data.get('awards')) if resume_json_data.get('awards') else None
        certifications = json.dumps(resume_json_data.get('certifications')) if resume_json_data.get('certifications') else None
        summary = resume_json_data.get('summary')
        match_score_overall = resume_json_data.get('match_score', {}).get('overall')
        match_score_details = json.dumps(resume_json_data.get('match_score', {}).get('details')) if resume_json_data.get('match_score', {}).get('details') else None

        cursor.execute('''
            INSERT INTO resumes (
                filename, folder, full_name, email, phone, linkedin, github,
                skills, education, experience, projects, awards, certifications,
                summary, match_score_overall, match_score_details
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            filename, folder_name, full_name, email, phone, linkedin, github,
            skills, education, experience, projects, awards, certifications,
            summary, match_score_overall, match_score_details
        ))
        conn.commit()
        resume_id = cursor.lastrowid
        conn.close()
        return jsonify({'message': 'Resume saved successfully', 'id': resume_id}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/resumes', methods=['GET'])
def get_all_resumes():
    folder = request.args.get('folder', 'default')
    db_path = os.path.join(DATABASE_DIR, folder, 'resumes.db')
    if not os.path.exists(db_path):
        return jsonify([]), 200

    try:
        conn = get_db_connection(db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT
                id, filename, folder, full_name, email, phone, linkedin, github,
                skills, education, experience, projects, awards, certifications,
                summary, match_score_overall, match_score_details
            FROM resumes
        ''')
        resumes = cursor.fetchall()
        conn.close()

        res_list = []
        for r in resumes:
            resume_dict = {
                'id': r['id'],
                'filename': r['filename'],
                'folder': r['folder'],
                'data': {
                    'full_name': r['full_name'],
                    'email': r['email'],
                    'phone': r['phone'],
                    'linkedin': r['linkedin'],
                    'github': r['github'],
                    'skills': json.loads(r['skills']) if r['skills'] else None,
                    'education': json.loads(r['education']) if r['education'] else None,
                    'experience': json.loads(r['experience']) if r['experience'] else None,
                    'projects': json.loads(r['projects']) if r['projects'] else None,
                    'awards': json.loads(r['awards']) if r['awards'] else None,
                    'certifications': json.loads(r['certifications']) if r['certifications'] else None,
                    'summary': r['summary'],
                    'match_score': {
                        'overall': r['match_score_overall'],
                        'details': json.loads(r['match_score_details']) if r['match_score_details'] else None
                    }
                }
            }
            res_list.append(resume_dict)
        return jsonify(res_list), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/resume/<int:resume_id>', methods=['GET'])
def get_resume_by_id(resume_id):
    folder = request.args.get('folder', 'default')
    db_path = os.path.join(DATABASE_DIR, folder, 'resumes.db')
    if not os.path.exists(db_path):
        return jsonify({'message': 'No resumes database found'}), 404

    try:
        conn = get_db_connection(db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT
                id, filename, folder, full_name, email, phone, linkedin, github,
                skills, education, experience, projects, awards, certifications,
                summary, match_score_overall, match_score_details
            FROM resumes
            WHERE id = ?
        ''', (resume_id,))
        r = cursor.fetchone()
        conn.close()

        if r:
            resume_dict = {
                'id': r['id'],
                'filename': r['filename'],
                'folder': r['folder'],
                'data': {
                    'full_name': r['full_name'],
                    'email': r['email'],
                    'phone': r['phone'],
                    'linkedin': r['linkedin'],
                    'github': r['github'],
                    'skills': json.loads(r['skills']) if r['skills'] else None,
                    'education': json.loads(r['education']) if r['education'] else None,
                    'experience': json.loads(r['experience']) if r['experience'] else None,
                    'projects': json.loads(r['projects']) if r['projects'] else None,
                    'awards': json.loads(r['awards']) if r['awards'] else None,
                    'certifications': json.loads(r['certifications']) if r['certifications'] else None,
                    'summary': r['summary'],
                    'match_score': {
                        'overall': r['match_score_overall'],
                        'details': json.loads(r['match_score_details']) if r['match_score_details'] else None
                    }
                }
            }
            return jsonify(resume_dict), 200
        else:
            return jsonify({'message': 'Resume not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/resume/<int:resume_id>', methods=['DELETE'])
def delete_resume(resume_id):
    folder = request.args.get('folder', 'default')
    db_path = os.path.join(DATABASE_DIR, folder, 'resumes.db')
    if not os.path.exists(db_path):
        return jsonify({'message': 'No resumes database found'}), 404

    try:
        conn = get_db_connection(db_path)
        cursor = conn.cursor()
        cursor.execute('DELETE FROM resumes WHERE id = ?', (resume_id,))
        conn.commit()
        rows_affected = cursor.rowcount
        conn.close()

        if rows_affected > 0:
            return jsonify({'message': 'Resume deleted successfully'}), 200
        else:
            return jsonify({'message': 'Resume not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/save_database', methods=['POST'])
def save_database():
    data = request.get_json()
    target_dir = data.get('target_dir')
    folder_name = data.get('folder', 'default')

    if not target_dir:
        return jsonify({'error': 'Target directory is required'}), 400

    source_db_path = os.path.join(DATABASE_DIR, folder_name, 'resumes.db')

    if not os.path.exists(source_db_path):
        return jsonify({'error': f'Database not found for folder {folder_name}'}), 404

    try:
        # Ensure the target directory exists
        os.makedirs(target_dir, exist_ok=True)
        destination_db_path = os.path.join(target_dir, 'resumes.db')
        shutil.copy(source_db_path, destination_db_path)
        return jsonify({'message': f'Database saved successfully to {destination_db_path}'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)