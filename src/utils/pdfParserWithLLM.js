//import * as pdfjsLib from 'pdfjs-dist/build/pdf';
import { jsonrepair } from 'jsonrepair';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
import PdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.mjs?worker';

pdfjsLib.GlobalWorkerOptions.workerPort = new PdfWorker();
pdfjsLib.GlobalWorkerOptions.workerSrc = ''; // Prevent fallback to URL-based loading


//pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.js`;

/**
 * Extract raw text from a PDF file
 */
export async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let text = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map(item => item.str).join(' ') + '\n';
  }

  return text;
}

/**
 * Call local Ollama LLM to extract structured data
 * @param {string} resumeText - The text extracted from the resume
 * @param {object} parsedJD - The parsed job description data (optional)
 * @returns {Promise<object>} - Structured resume data with match score if JD provided
 */
export async function parseWithLLM(resumeText, parsedJD = null) {
  // Format job criteria if available
  let jobCriteria = "No job description provided";
  let includeMatchScore = false;
  
  if (parsedJD) {
    jobCriteria = `
    Education Requirements: ${parsedJD.education_requirements?.join(', ') || 'None specified'}
    Must-Have Skills: ${parsedJD.must_have_skills?.join(', ') || 'None specified'}
    Experience Criteria: ${parsedJD.experience_criteria?.join(', ') || 'None specified'}
    Optional Bonuses: ${parsedJD.optional_bonuses?.join(', ') || 'None specified'}
    `;
    includeMatchScore = true;
  }

  const prompt = `
You are a professional resume parser with expertise in extracting structured information from resumes.

Your task is to extract the following information from the resume text:
1. Full Name
2. Email Address
3. Phone Number
4. Skills (as a list)
5. Education (as a list of objects with institution, degree, field, and dates)
6. Work Experience (as a list of objects with company, position, dates, and description)

Job Criteria:
${jobCriteria}

Resume Text:
"""${resumeText}"""

Respond ONLY with a valid JSON object in this format:
{
  "full_name": "string",
  "email": "string",
  "phone": "string",
  "skills": ["skill1", "skill2", ...],
  "education": [
    {
      "institution": "string",
      "degree": "string",
      "field": "string",
      "dates": "string"
    },
    ...
  ],
  "experience": [
    {
      "company": "string",
      "position": "string",
      "dates": "string",
      "description": "string"
    },
    ...
  ]${includeMatchScore ? `,
  "match_score": {
    "overall": 0-100,
    "skills_match": 0-100,
    "education_match": 0-100,
    "experience_match": 0-100,
    "match_details": "Brief explanation of the match score"
  }` : ''}
}
`;

try {
  console.log('Sending prompt to LLM:', prompt);
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'mistral:latest',
      prompt: prompt,
      stream: false,
    }),
  });
  

  const result = await response.json();
  console.log('test:', result.response);
  
  // Log the result for debugging
  if (!result.response) {
    console.error('LLM response missing or undefined:', result);
    return null;
  }

  const match = result.response.match(/\{[\s\S]*\}/);
    if (!match) {
      console.error('No JSON object found in LLM response:', result.response);
      return null;
    } 

  // Repair the JSON before parsing
  const repaired = jsonrepair(match[0]);


  

  try {
    console.log('LLM response:', repaired);
    return JSON.parse(repaired);
  } catch (parseErr) {
    console.error('Failed to parse LLM response as JSON:', result.response);
    return null;
  }
} catch (err) {
  console.error('LLM error:', err);
  return null;
}
}
