import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { BriefingItem, Source } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const generateTweetsForSummary = async (interest: string, summary: string): Promise<string[]> => {
    const tweetPrompt = `
      Based on the following summary about "${interest}", generate exactly 3 tweets for a professional comedy writer's social media feed.

      **Summary:**
      ${summary}

      **Guidelines:**
      - **Character Limit:** Each tweet must be a maximum of 250 characters.
      - **No Hashtags:** Do not include any hashtags.
      - **Tone & Style:** Sharply satirical, witty, and comedic. Use irony and clever observations.
    `;

    try {
      const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: tweetPrompt,
          config: {
              responseMimeType: "application/json",
              responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                      tweets: {
                          type: Type.ARRAY,
                          items: {
                              type: Type.STRING,
                              description: "A satirical tweet, max 250 chars, no hashtags."
                          }
                      }
                  }
              }
          }
      });
      
      const responseText = response.text.trim();
      const jsonResponse = JSON.parse(responseText);
      return jsonResponse.tweets || [];
    } catch (e) {
        console.error("Failed to generate or parse JSON for tweets:", e);
        return [];
    }
}

export const generateBriefingForInterest = async (interest: string, summaryLength: string): Promise<BriefingItem> => {
  const lengthInstructions: { [key: string]: string } = {
    'Short': 'a concise summary of about 3-4 sentences',
    'Medium': 'a detailed report of 2-3 paragraphs',
    'Detailed': 'a comprehensive, in-depth analysis of 4-5 paragraphs'
  };

  const instruction = lengthInstructions[summaryLength] || lengthInstructions['Medium'];

  const prompt = `
    Provide ${instruction} on the most important news and developments in the last 24 hours about "${interest}". 
    Synthesize information from multiple sources to create a brief, easy-to-read report. 
    Focus on the key facts and most significant updates.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}],
      },
    });
    
    const summary = response.text;
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;

    const sources: Source[] = groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      uri: chunk.web?.uri || '#',
      title: chunk.web?.title || 'Unknown Source'
    })).filter((source, index, self) => 
        index === self.findIndex((s) => s.uri === source.uri)
    ) || [];

    const tweets = await generateTweetsForSummary(interest, summary);

    return {
      interest,
      summary,
      sources,
      tweets,
    };
  } catch (error) {
    console.error(`Error fetching briefing for ${interest}:`, error);
    throw new Error(`Failed to generate briefing for ${interest}.`);
  }
};