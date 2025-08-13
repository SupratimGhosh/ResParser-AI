import { useState, useEffect } from 'react';

const ResumeDatabase = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [searchCriteria, setSearchCriteria] = useState({
    name: '',
    email: '',
    skill: '',
    minScore: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load all resumes on component mount
  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/resumes');
    const data = await response.json();
    // Parse the 'data' field from string to JSON object for each resume
    const parsedResumes = data.map(resume => ({
      ...resume,
      data: JSON.parse(resume.data)
    }));
    setResumes(parsedResumes);
  
      setError(null);
    } catch (err) {
      console.error('Error loading resumes:', err);
      setError('Failed to load resumes from database');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      // Implement search logic on the frontend for now, or extend backend later
      const allResumesResponse = await fetch('http://localhost:5000/resumes');
      const allResumesData = await allResumesResponse.json();
      const parsedAllResumes = allResumesData.map(resume => ({
        ...resume,
        data: JSON.parse(resume.data)
      }));

      const results = parsedAllResumes.filter(resume => {
        const resumeData = resume.data;
        const nameMatch = searchCriteria.name ? (resumeData.full_name || '').toLowerCase().includes(searchCriteria.name.toLowerCase()) : true;
        const emailMatch = searchCriteria.email ? (resumeData.email || '').toLowerCase().includes(searchCriteria.email.toLowerCase()) : true;
        const skillMatch = searchCriteria.skill ? (resumeData.skills || []).some(skill => skill.toLowerCase().includes(searchCriteria.skill.toLowerCase())) : true;
        const minScoreMatch = searchCriteria.minScore ? (resumeData.match_score?.overall || 0) >= parseInt(searchCriteria.minScore, 10) : true;
        return nameMatch && emailMatch && skillMatch && minScoreMatch;
      });
      setResumes(results);
    } catch (err) {
      console.error('Error searching resumes:', err);
      setError('Failed to search resumes');
    }
  };

  const handleResetSearch = () => {
    setSearchCriteria({
      name: '',
      email: '',
      skill: '',
      minScore: ''
    });
    loadResumes();
  };

  const handleViewDetails = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/resume/${id}`);
    const data = await response.json();
    if (response.ok) {
      // Parse the 'data' field from string to JSON object
      const parsedData = { ...data, data: JSON.parse(data.data) };
      setSelectedResume(parsedData);
    } else {
      throw new Error(data.message || 'Failed to fetch resume details');
    }
      setSelectedResume(parsedData);
    } catch (err) {
      console.error('Error loading resume details:', err);
      setError('Failed to load resume details');
    }
  };

  const handleDeleteResume = async (id) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      try {
        const response = await fetch(`http://localhost:5000/resume/${id}`, {
          method: 'DELETE'
        });
        const success = response.ok;
        if (success) {
          // If the deleted resume was selected, clear the selection
          if (selectedResume && selectedResume.id === id) {
            setSelectedResume(null);
          }
          // Reload the resumes list
          loadResumes();
        } else {
          setError('Failed to delete resume');
        }
      } catch (err) {
        console.error('Error deleting resume:', err);
        setError('Failed to delete resume');
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchCriteria(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Resume Database</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {/* Search Form */}
      <div className="bg-white shadow-md rounded p-4 mb-6">
        <h3 className="text-lg font-semibold mb-3">Search Resumes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={searchCriteria.name}
              onChange={handleInputChange}
              className="w-full p-2 border rounded"
              placeholder="Search by name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="text"
              name="email"
              value={searchCriteria.email}
              onChange={handleInputChange}
              className="w-full p-2 border rounded"
              placeholder="Search by email"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Skill</label>
            <input
              type="text"
              name="skill"
              value={searchCriteria.skill}
              onChange={handleInputChange}
              className="w-full p-2 border rounded"
              placeholder="Search by skill"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Min Score</label>
            <input
              type="number"
              name="minScore"
              value={searchCriteria.minScore}
              onChange={handleInputChange}
              className="w-full p-2 border rounded"
              placeholder="Minimum match score"
              min="0"
              max="100"
            />
          </div>
        </div>
        <div className="mt-4 flex space-x-2">
          <button
            onClick={handleSearch}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            Search
          </button>
          <button
            onClick={handleResetSearch}
            className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded"
          >
            Reset
          </button>
        </div>
      </div>
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Resumes List */}
        <div className="w-full md:w-1/2">
          <h3 className="text-lg font-semibold mb-3">Resumes ({resumes.length})</h3>
          {loading ? (
            <div className="text-center py-4">Loading...</div>
          ) : resumes.length === 0 ? (
            <div className="text-center py-4 bg-gray-50 rounded">No resumes found</div>
          ) : (
            <div className="bg-white shadow-md rounded overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Match Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {resumes.map((resume) => (
                    <tr key={resume.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">{resume.full_name || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{resume.email || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {resume.match_score?.overall !== undefined ? (
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2.5 mr-2">
                              <div 
                                className="bg-blue-600 h-2.5 rounded-full" 
                                style={{ width: `${resume.match_score.overall}%` }}
                              ></div>
                            </div>
                            <span>{resume.match_score.overall}%</span>
                          </div>
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleViewDetails(resume.id)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleDeleteResume(resume.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        
        {/* Resume Details */}
        <div className="w-full md:w-1/2">
          <h3 className="text-lg font-semibold mb-3">Resume Details</h3>
          {selectedResume ? (
            <div className="bg-white shadow-md rounded p-4">
              <h4 className="text-xl font-bold mb-2">{selectedResume.full_name || 'No Name'}</h4>
              <p className="text-gray-600 mb-4">{selectedResume.email} • {selectedResume.phone || 'No Phone'}</p>
              
              {selectedResume.match_score && (
                <div className="mb-6">
                  <h5 className="font-semibold mb-2">Match Scores</h5>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Overall</p>
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                          <div 
                            className="bg-blue-600 h-2.5 rounded-full" 
                            style={{ width: `${selectedResume.match_score.overall}%` }}
                          ></div>
                        </div>
                        <span>{selectedResume.match_score.overall}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Skills</p>
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                          <div 
                            className="bg-green-500 h-2.5 rounded-full" 
                            style={{ width: `${selectedResume.match_score.skills_match}%` }}
                          ></div>
                        </div>
                        <span>{selectedResume.match_score.skills_match}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Education</p>
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                          <div 
                            className="bg-purple-500 h-2.5 rounded-full" 
                            style={{ width: `${selectedResume.match_score.education_match}%` }}
                          ></div>
                        </div>
                        <span>{selectedResume.match_score.education_match}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Experience</p>
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                          <div 
                            className="bg-yellow-500 h-2.5 rounded-full" 
                            style={{ width: `${selectedResume.match_score.experience_match}%` }}
                          ></div>
                        </div>
                        <span>{selectedResume.match_score.experience_match}%</span>
                      </div>
                    </div>
                  </div>
                  {selectedResume.match_score.match_details && (
                    <div className="mt-3 p-3 bg-gray-50 rounded text-sm">
                      <p className="font-medium mb-1">Match Details:</p>
                      <p>{selectedResume.match_score.match_details}</p>
                    </div>
                  )}
                </div>
              )}
              
              <div className="mb-6">
                <h5 className="font-semibold mb-2">Skills</h5>
                <div className="flex flex-wrap gap-2">
                  {selectedResume.skills && selectedResume.skills.length > 0 ? (
                    selectedResume.skills.map((skill, index) => (
                      <span key={index} className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500">No skills listed</p>
                  )}
                </div>
              </div>
              
              <div className="mb-6">
                <h5 className="font-semibold mb-2">Education</h5>
                {selectedResume.education && selectedResume.education.length > 0 ? (
                  <div className="space-y-3">
                    {selectedResume.education.map((edu, index) => (
                      <div key={index} className="border-l-2 border-gray-200 pl-3">
                        <p className="font-medium">{edu.institution}</p>
                        <p>{edu.degree} {edu.field && `in ${edu.field}`}</p>
                        <p className="text-sm text-gray-600">{edu.dates}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No education listed</p>
                )}
              </div>
              
              <div>
                <h5 className="font-semibold mb-2">Experience</h5>
                {selectedResume.experience && selectedResume.experience.length > 0 ? (
                  <div className="space-y-4">
                    {selectedResume.experience.map((exp, index) => (
                      <div key={index} className="border-l-2 border-gray-200 pl-3">
                        <p className="font-medium">{exp.position}</p>
                        <p>{exp.company}</p>
                        <p className="text-sm text-gray-600">{exp.dates}</p>
                        <p className="mt-1 text-sm">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No experience listed</p>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded p-8 text-center">
              <p className="text-gray-500">Select a resume to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeDatabase;