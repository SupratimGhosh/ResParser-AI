import { useRef, useState, useEffect } from 'react';
import { processResumesInBatches } from '../utils/batchResumeParser';

import Button from './Realism.jsx';
import Loader from './Loader.jsx';
import ModernProgressBar from './ModernProgressBar.jsx';

const FolderInput = ({ setResumes, setLoading, parsedJD }) => {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [parsedData, setParsedData] = useState([]);
  const [progress, setProgress] = useState({ completed: 0, total: 0 ,finished: false});
  const [folderName, setFolderName] = useState("");

  const handleButtonClick = () => {
    if (inputRef.current) {
      inputRef.current.click();
    }
  };

  const handleFolderChange = async (e) => {
    const fileList = Array.from(e.target.files || []).filter(file =>
      file.name.endsWith('.pdf')
    );

    setFiles(fileList);
    if (fileList.length > 0 && fileList[0].webkitRelativePath) {
      const firstPath = fileList[0].webkitRelativePath;
      const folder = firstPath.split('/')[0];
      setFolderName(folder);
    } else {
      setFolderName("");
    }
    
    if (!parsedJD) {
      alert('Please parse a job description first before uploading resumes.');
      setFiles([]);
      return;
    }
    
    setLoading(true);
    setProgress({ completed: 0, total: fileList.length });

    try {
      // Pass the parsed JD to the resume processing function
      const parsed = await processResumesInBatches(
        fileList,
        parsedJD,  // Pass the parsed JD data
        10,
        (completed, total) => setProgress({ completed, total })
      );

      const parsedWithFilenames = parsed.map((data, idx) => ({
        filename: fileList[idx].name,
        ...data
      }));

      setParsedData(parsedWithFilenames);
      setResumes(parsedWithFilenames);
    } catch (err) {
      console.error('Failed to process resumes:', err);
      setParsedData([]);
      setResumes([]);
    }

    setLoading(false);
    setProgress({ completed: 0, total: 0 ,finished: true}); // Reset progress after done
  };

  const isParsing = progress.total > 0 && progress.completed < progress.total;
  const isParsed = progress.finished;
 
  const percent = progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;

  return (
    <div>
      <br />
      <div className="flex items-center">
        <Button onClick={handleButtonClick}>📂 Browse Folder</Button>
        {folderName && (
          <div className="ml-3 text-sm text-cyan-300 font-semibold truncate" title={folderName}>
            {folderName}
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        id="folderUpload"
        type="file"
        webkitdirectory="true"
        directory=""
        multiple
        accept=".pdf,application/pdf"
        onChange={handleFolderChange}
        className="hidden"
      />

      {/* Progress Bar with Loader */}
      {isParsing && (
        <div className="mt-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center flex-shrink-0" style={{ width: 24, height: 24, justifyContent: 'center', transform: 'scale(0.2)', paddingRight: 20 }}>
              <Loader />
            </div>
            <div className="flex-1" style={{marginTop: '0px'}}>
              <div style={{marginTop: '31px'}}><ModernProgressBar progress={percent} label={`${percent}% completed`} /></div>
            </div>
          </div>
          
        </div>
      )}

      {/* Results List: Only show after parsing is complete */}
      {files.length > 0 && isParsed && (
        <div className="mt-4 p-4 bg-white/10 rounded border border-white/20" style={{maxHeight: 'calc(100vh - 300px)', overflow: 'auto'}}>
          <ul className="space-y-2">
            {parsedData.map((entry, i) => (
              <li key={i} className="text-sm p-2 rounded bg-white/5 hover:bg-white/10 transition-colors">
                <strong className="text-cyan-300">{entry.filename}</strong>
                <span className="text-gray-300 ml-2">—</span>
                <span className="text-white">{entry.FullName || entry["Full Name"] || entry.Name || entry.full_name || 'No name found'}</span>
                {entry.match_score && (
                  <span className="ml-2 px-2 py-0.5 bg-green-900/50 text-green-300 rounded-full text-xs">
                    Match: {entry.match_score.overall}%
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default FolderInput;
