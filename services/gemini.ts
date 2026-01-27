
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { TripPlan, PlaceDetails, TripRequest } from "../components/types";

const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const tripPlanSchema = {
  type: Type.OBJECT,
  properties: {
    tripName: { type: Type.STRING },
    summary: { type: Type.STRING },
    totalDistance: { type: Type.STRING },
    googleMapsLink: { type: Type.STRING },
    outbound_leg: {
      type: Type.OBJECT,
      properties: {
        description: { type: Type.STRING },
        itinerary: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.INTEGER },
              stopName: { type: Type.STRING },
              description: { type: Type.STRING },
              distanceFromStart: { type: Type.NUMBER, description: "Cumulative distance in km from the origin" },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      }
    },
    return_leg: {
      type: Type.OBJECT,
      properties: {
        description: { type: Type.STRING },
        itinerary: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.INTEGER },
              stopName: { type: Type.STRING },
              description: { type: Type.STRING },
              isHighwayPoint: { type: Type.BOOLEAN }
            }
          }
        }
      }
    }
  },
  required: ["tripName", "summary", "totalDistance", "outbound_leg", "return_leg"]
};

const extractJsonFromText = (text: string): any => {
  if (!text) return null;
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1) return null;
  try {
    return JSON.parse(text.substring(firstBrace, lastBrace + 1));
  } catch (e) {
    console.error("JSON Parse Error", e);
    return null;
  }
};

export const generateTripItinerary = async (
  start: string,
  end: string,
  days: number,
  isRoundTrip: boolean,
  preferences: string
): Promise<{ plan: any; groundingSources: any[] }> => {
  const ai = getAiClient();
  
  const systemInstruction = `
    You are a Senior Geospatial Algorithm Specialist. Your task is to generate a high-precision motorcycle/cycling expedition plan.
    
    MISSION LOGIC:
    1. OUTBOUND (ADVENTURE): 
       - Prioritize scenic/coastal/rural roads.
       - ANTI-BACKTRACKING: You MUST sequence waypoints strictly by their distance from ${start}. 
       - No stop can be 'behind' the previous one relative to the destination.
       - Filter out detours >10km.
    
    2. INBOUND (EXPRESS):
       - This route MUST use National Highways or fastest possible roads.
       - PATH DIFFERENTIATION: Avoid overlapping with the outbound route to create a 'Loop'.
    
    3. VALIDATION: Use real-world road names (e.g., ECR, NH45).
  `;

  const prompt = `
    GENERATE EXPEDITION: ${start} to ${end}.
    Total Duration: ${days} days.
    Style: Round Trip (Scenic Out / Fast Return).
    Preferences: ${preferences}
    
    Output a strictly formatted JSON object matching the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingBudget: 32768 },
        responseMimeType: 'application/json',
        responseSchema: tripPlanSchema as any,
      }
    });

    const plan = extractJsonFromText(response.text);
    const groundingSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return { plan, groundingSources };
  } catch (error) {
    console.error("Geospatial Processing Error:", error);
    throw error;
  }
};

export const getPlaceDetails = async (query: string): Promise<{ details: PlaceDetails; groundingSources: any[] }> => {
  const ai = getAiClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Details for: "${query}". Provide a summary, address, and rating if available.`,
      config: {
        tools: [{ googleMaps: {} }],
      }
    });
    const groundingSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    return { 
      details: { name: query, summary: response.text }, 
      groundingSources 
    };
  } catch (error) {
    return { details: { name: query, summary: "Details unavailable." }, groundingSources: [] };
  }
};
