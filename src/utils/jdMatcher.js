// Utility for job description matching with local LLMs and embeddings

/**
 * Extract structured data from job description using local LLM (mistral)
 * @param {string} jdText
 * @returns {Promise<object>} JSON with extracted job requirements
 */
export async function extractKeywordsFromJD(jdText) {
  const prompt = `
      You are a senior talent acquisition specialist with domain expertise in skill matching and résumé parsing.

      Your task is to analyze the following **job description** and extract the key selection criteria. These should include:

      1. Required education background
      2. Must-have skills (technical + soft)
      3. Preferred experience (domains, years, tools, etc.)
      4. Optional/nice-to-have extras

      ---  
      Job Description:  
      """
      ${jdText}
      """  
      ---

      Respond ONLY in this JSON format:

      {
        "education_requirements": ["..."],
        "must_have_skills": ["..."],
        "experience_criteria": ["..."],
        "optional_bonuses": ["..."]
      }

  `;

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
  console.log(result);
  
  const match = result.response.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('No JSON object found in LLM response');
  return JSON.parse(match[0]);
}

/**
 * Sort and filter resumes based on match scores provided by the LLM
 * @param {Array} parsedResumes - Array of parsed resume objects with match_score
 * @param {number} limit - Maximum number of results to return (default: 10)
 * @returns {Array} - Sorted array of resumes by match score
 */
export function sortResumesByMatchScore(parsedResumes, limit = 10) {
  if (!parsedResumes || parsedResumes.length === 0) {
    return [];
  }
  
  // Filter out resumes without match scores
  const validResumes = parsedResumes.filter(resume => resume && resume.match_score && typeof resume.match_score.overall === 'number');
  
  // Sort by overall match score (descending)
  const sortedResumes = validResumes.sort((a, b) => b.match_score.overall - a.match_score.overall);
  
  // Return the top N results
  return sortedResumes.slice(0, limit);
}

/**
 * Get embedding for a string using local embedding LLM (all-minilm)
 * @param {string} text
 * @returns {Promise<number[]>}
 */
export async function getEmbedding(text) {
  const response = await fetch('http://localhost:11434/api/embeddings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'all-minilm', prompt: text })
  });
  const data = await response.json();
  console.log(data);
  
  if (data.embedding) return data.embedding;
  if (data.embeddings && data.embeddings[0] && data.embeddings[0].embedding) return data.embeddings[0].embedding;
  throw new Error('No embedding found in response');
}