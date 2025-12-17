import { GoogleGenAI, Type } from "@google/genai";
import { AgentType, AnalysisResult, SubmissionCheckResult, VerificationResult, Highlight } from '../types';

const apiKey = process.env.API_KEY || ''; // Ensure this is available
const ai = new GoogleGenAI({ apiKey });

// 1. Rigor Agent: Checks statistical formatting (APA)
export const checkRigor = async (text: string): Promise<Highlight[]> => {
  if (!text) return [];

  const prompt = `
    Analyze the following academic text for statistical reporting errors based on APA 7th edition guidelines.
    Focus on p-values (italics), symbol spacing, and decimal places.
    Return a list of specific errors found.
    Text: "${text}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING, description: "The exact substring from the text that has the error" },
              message: { type: Type.STRING, description: "Description of the error" },
              suggestion: { type: Type.STRING, description: "The corrected format" },
              type: { type: Type.STRING, enum: ["error", "warning"] }
            },
            required: ["text", "message", "suggestion", "type"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || '[]');
    return rawData.map((item: any, index: number) => ({
      ...item,
      id: `rigor-${index}`,
      agent: AgentType.RIGOR
    }));
  } catch (error) {
    console.error("Rigor check failed", error);
    return [];
  }
};

// 2. Scalable Analysis Agent: Generates data insights
export const performAnalysis = async (query: string, context: string): Promise<AnalysisResult> => {
  const prompt = `
    You are a Data Analysis Agent capable of handling large datasets (simulated).
    Context: The user is working on a paper about "Urban Density and Micro-climate".
    Dataset: 'Census_2024_Final.csv' (12GB). Columns: [District, Population_Density, Avg_Temp_Summer, Green_Space_Ratio].
    
    User Query: "${query}"
    
    Generate a JSON response containing a summary of the analysis and chart data.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            sqlQuery: { type: Type.STRING },
            chartType: { type: Type.STRING, enum: ['bar', 'line', 'scatter'] },
            chartData: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  value: { type: Type.NUMBER },
                  secondary: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Analysis failed", error);
    return { summary: "Analysis failed due to API error.", chartData: [] };
  }
};

// 3. Pre-submission Agent: Checks desk rejection criteria
export const runPreSubmissionChecks = async (text: string): Promise<SubmissionCheckResult> => {
  const prompt = `
    You are an Academic Editor Agent. Check the text for "Desk Rejection" risks.
    Criteria:
    1. Blind Review: Check for author names (e.g., "Dr. Ahmet Yılmaz").
    2. Ethics: Check for "conflict of interest" or "ethics committee" statements.
    3. Formatting: General structure.
    
    Text: "${text}"
    
    Return JSON with a score (0-100) and list of critical errors.
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    score: { type: Type.NUMBER },
                    criticalErrors: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                title: { type: Type.STRING },
                                description: { type: Type.STRING },
                                type: { type: Type.STRING, enum: ['blind-review', 'ethics', 'formatting'] }
                            }
                        }
                    },
                    warnings: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    }
                }
            }
        }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Pre-submission check failed", error);
    return { score: 0, criticalErrors: [], warnings: [] };
  }
};

// 4. Literature Interaction Agent: Verifies claims
export const verifyLiterature = async (text: string): Promise<VerificationResult[]> => {
    // We simulate extracting claims and checking against a PDF context
    const prompt = `
      You are a Literature Verification Agent.
      Context: User has cited "Miller (2023)" and "Johnson et al. (2024)".
      Analyze the text for claims attributed to these sources.
      
      Verify if the claims match the following (simulated) source truth:
      - Miller (2023): Found 65% of undergraduates use AI.
      - Johnson (2024): Found AI essays score 22% lower on creativity (NOT 15%).
      
      Text: "${text}"
      
      Return JSON array of verification results.
    `;
  
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        claim: { type: Type.STRING },
                        status: { type: Type.STRING, enum: ['verified', 'disputed', 'missing'] },
                        source: { type: Type.STRING },
                        confidence: { type: Type.NUMBER },
                        correction: { type: Type.STRING }
                    }
                }
            }
        }
      });
      return JSON.parse(response.text || '[]');
    } catch (error) {
      console.error("Lit verification failed", error);
      return [];
    }
  };