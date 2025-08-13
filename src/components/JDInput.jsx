import { useState } from 'react';
import Button from './Realism.jsx';
import InputBox from './InputBox.jsx';
import Loader2 from './Loader2.jsx';
import { extractKeywordsFromJD } from '../utils/jdMatcher.js';

const JDInput = ({ setParsedJD, loading }) => {
  const [jobDesc, setJobDesc] = useState('');
  const [parsingLoading, setParsingLoading] = useState(false);
  const [parsedData, setParsedData] = useState(null);

  const handleParseJD = async () => {
    if (!jobDesc) {
      alert('Please enter a job description.');
      return;
    }

    setParsingLoading(true);
    try {
      // Extract structured data from job description using LLM
      const parsedJD = await extractKeywordsFromJD(jobDesc);
      setParsedData(parsedJD);
      setParsedJD(parsedJD); // Pass the parsed JD data up to parent component
      console.log('Parsed JD:', parsedJD);
    } catch (err) {
      console.error('Error parsing job description:', err);
      alert('Error parsing job description. Please check your local LLM is running.');
    } finally {
      setParsingLoading(false);
    }
  };

  return (
    <div className="mb-4">
      <label className="block font-medium">Job Description:</label>
      <InputBox value={jobDesc} onChange={e => setJobDesc(e.target.value)} placeholder="Enter job description..." />
      <div className="flex items-center mt-4">
        <Button onClick={handleParseJD} disabled={loading || parsingLoading}>
          {parsingLoading ? '🔄 Parsing...' : '📋 Parse Job Description'}
        </Button>
        {parsingLoading && (
          <div style={{transform: 'scale(0.3)'}}>
            <Loader2 />
          </div>
        )}
      </div>
      
      {parsedData && (
        <div className="mt-4 p-3 bg-green-900/30 border border-green-500/30 rounded">
          <p className="text-green-300 text-sm mb-2">✅ Job description parsed successfully!</p>
          <div className="text-xs text-white/70">
            <p><strong>Education:</strong> {parsedData.education_requirements?.join(', ') || 'None specified'}</p>
            <p><strong>Skills:</strong> {parsedData.must_have_skills?.join(', ') || 'None specified'}</p>
            <p><strong>Experience:</strong> {parsedData.experience_criteria?.join(', ') || 'None specified'}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default JDInput;