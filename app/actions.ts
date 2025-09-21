
'use server';

import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { BriefingItem, Source } from '../types';

if (!process.env.API_KEY) {
  // This warning is for development; in a deployed environment, the key must be set.
  console.warn("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const generateTweetsForSummary = async (interest: string, summary: string): Promise<string[]> => {
    const tweetPrompt = `
      Based on the following summary about "${interest}", generate exactly 3 tweets for a professional comedy writer's social media feed.

      **Summary:**
      ${summary}

      **Guidelines:**
      - **Character Limit:** Each tweet must be a maximum of 250 characters.
      - **No Hashtags:** Do not include any hashtags.
      - **Tone & Style:** Sharply satirical, comedy-writer-worthy. Masterfully blend sharp-edged, razor-sharp, clever wordplay, and unexpected perspectives to highlight the absurdity within this serious topic. Each tweet should ooze a comedic edge that resonates with users who crave intellectual humor. Use wit, irony, and clever observations.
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
        // Return empty array on failure to not break the user experience
        return [];
    }
}

const generateSingleBriefingForInterest = async (interest: string, summaryLength: string): Promise<BriefingItem> => {
  const lengthInstructions: { [key: string]: string } = {
    'Short': 'a brief, 1-2 sentence summary',
    'Medium': 'a detailed, 2-3 paragraph report',
    'Detailed': 'a comprehensive, 4-5 paragraph in-depth analysis'
  };

  const instruction = lengthInstructions[summaryLength] || lengthInstructions['Medium'];

  const prompt = `
    Provide ${instruction} of the most important news and developments in the last 24 hours about "${interest}". 
    Synthesize information from multiple high-quality sources to create an informative, easy-to-read report.
    Go beyond the headlines and cover the key facts, context, and most significant updates.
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
        source.uri !== '#' && index === self.findIndex((s) => s.uri === source.uri)
    ) || [];

    let tweets: string[] = [];
    if (summary) {
        tweets = await generateTweetsForSummary(interest, summary);
    }

    return {
      interest,
      summary,
      sources,
      tweets
    };
  } catch (error) {
    console.error(`Error fetching briefing for ${interest}:`, error);
    throw new Error(`Failed to generate briefing for ${interest}.`);
  }
};

export async function generateBriefing(interests: string[], summaryLength: string): Promise<{ data: BriefingItem[] | null; error: string | null; }> {
  if (!interests || interests.length === 0) {
    return { data: null, error: "Please provide at least one interest." };
  }

  const validLengths = ['Short', 'Medium', 'Detailed'];
  if (!validLengths.includes(summaryLength)) {
    console.error(`Invalid summary length provided: ${summaryLength}`);
    return { data: null, error: "An invalid summary length was provided." };
  }

  try {
    const briefingPromises = interests.map(interest => 
        generateSingleBriefingForInterest(interest, summaryLength)
    );
    const results = await Promise.all(briefingPromises);
    return { data: results, error: null };
  } catch (err) {
    console.error("An error occurred in generateBriefing:", err);
    return { data: null, error: "An error occurred while generating the briefing. Please check your API key and try again." };
  }
}
