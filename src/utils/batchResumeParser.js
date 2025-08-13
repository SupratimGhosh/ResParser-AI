import { extractTextFromPDF, parseWithLLM } from './pdfParserWithLLM';
import pLimit from 'p-limit';

/**
 * Batch process PDF resumes: extract text, parse with LLM, with concurrency control.
 * @param {File[]} pdfFiles - Array of PDF File objects
 * @param {object} parsedJD - Parsed job description data (optional)
 * @param {number} concurrency - Number of concurrent LLM calls (default: 10)
 * @param {function} onProgress - Optional callback for progress updates
 * @returns {Promise<Array>} - Array of parsed resume objects with match scores
 */
export async function processResumesInBatches(pdfFiles, parsedJD = null, concurrency = 10, onProgress) {
  // Step 1: Extract text from all PDFs
  const resumeTexts = await Promise.all(
    pdfFiles.map(file => extractTextFromPDF(file))
  );

  // Step 2: Set up concurrency limiter
  const limit = pLimit(concurrency);
  let completed = 0;
  const total = resumeTexts.length;

  // Step 3: Parse resumes with LLM, limiting concurrency
  const parsePromises = resumeTexts.map((text, idx) =>
    limit(async () => {
      // Pass the parsed JD to the LLM for better parsing and matching
      const parsed = await parseWithLLM(text, parsedJD);
      // If parsing failed, return null
      if (!parsed) {
        completed++;
        if (onProgress) onProgress(completed, total);
        return null;
      }
      
      completed++;
      if (onProgress) onProgress(completed, total);
      return parsed;
    })
  );

  // Step 4: Wait for all parsing to finish
  const parsedResults = await Promise.all(parsePromises);

  // Step 5: If we have a parsed JD, sort results by match score (if available)
  if (parsedJD && parsedResults.some(r => r?.match_score?.overall)) {
    parsedResults.sort((a, b) => {
      // Handle null values
      if (!a || !a.match_score) return 1;
      if (!b || !b.match_score) return -1;
      return b.match_score.overall - a.match_score.overall;
    });
  }

  return parsedResults;
}