import { sortResumesByMatchScore } from '../utils/jdMatcher';
import { useState } from 'react';
import Save from './SaveButton';
const ResumeList = ({ resumes }) => {

  const handleSaveResumes = async () => {
    if (!resumes || resumes.length === 0) {
      alert('No resumes to save.');
      return;
    }

    for (const resume of resumes) {
      if (resume) {
        console.log("Saving resume to database:", resume.filename);
        try {
          await fetch('http://localhost:5000/resume', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename: resume.filename, data: resume, folder: 'default' }) // Using 'default' folder as per previous discussion
          });
          console.log("Saved resume to database");
        } catch (error) {
          console.error("Error saving resume to database:", error);
        }
      }
    }
    alert(`All resumes saved successfully.`);
  };







  if (!resumes || !resumes.length) return null;

  // Get top 10 resumes sorted by match score
  const topResumes = sortResumesByMatchScore(resumes, 10);

  return (
    <div>
      <div className="flex justify-between items-center mt-4 mb-2">
        <h2 className="text-xl font-semibold">Top Matching Resumes ({topResumes.length})</h2>
        <Save onSave={handleSaveResumes} />
      </div>
      <ul className="space-y-2">
          {topResumes.map((res, i) => {
          // Robustly access name, skills, and experience fields
          const name = res.FullName || res["Full Name"] || res.Name || res.full_name || res.name || 'N/A';
          const skills = res.skills || res.Skills || res.skillset || [];
          const experience = res.experience || res["Work Experience"] || res.Experience || 'N/A';
          
          // Get match score from the LLM-generated match_score field
          const score = res.match_score?.overall || 'N/A';
          const skillsMatch = res.match_score?.skills_match || 'N/A';
          const educationMatch = res.match_score?.education_match || 'N/A';
          const experienceMatch = res.match_score?.experience_match || 'N/A';
          const matchDetails = res.match_score?.match_details || '';
          
          return (
            <li key={i} className="p-4 border rounded bg-blue-900/50 shadow">
              <div className="flex justify-between items-start mb-2">
                <p className="font-bold text-lg">{name}</p>
                <div className="text-right">
                  <span className="text-2xl font-bold text-green-300">{score}%</span>
                  <div className="text-xs text-gray-300">Match Score</div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2 mb-3 mt-2">
                <div className="bg-blue-950/50 p-2 rounded">
                  <div className="text-xs text-gray-400">Skills Match</div>
                  <div className="text-lg font-bold text-cyan-300">{skillsMatch}%</div>
                </div>
                <div className="bg-blue-950/50 p-2 rounded">
                  <div className="text-xs text-gray-400">Education Match</div>
                  <div className="text-lg font-bold text-cyan-300">{educationMatch}%</div>
                </div>
                <div className="bg-blue-950/50 p-2 rounded">
                  <div className="text-xs text-gray-400">Experience Match</div>
                  <div className="text-lg font-bold text-cyan-300">{experienceMatch}%</div>
                </div>
              </div>
              
              {matchDetails && (
                <div className="mb-3 text-sm text-gray-300 bg-blue-950/30 p-2 rounded">
                  {matchDetails}
                </div>
              )}
              
              <p><strong>Skills:</strong> {Array.isArray(skills) ? skills.join(', ') : skills || 'N/A'}</p>
              <p><strong>Experience:</strong> {typeof experience === 'string' ? experience : 
                Array.isArray(experience) ? experience.map(exp => 
                  `${exp.position || ''} at ${exp.company || ''} (${exp.dates || ''})`
                ).join('; ') : 'N/A'}</p>
            </li>
          );
        })}
      </ul>
      
    </div>
  );
};

export default ResumeList;
// This component displays a list of resumes that match the job description.
// Each resume shows the name, score, skills, and experience.