
import { GoogleGenAI, Type } from "@google/genai";
import { FoodItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAIFoodEstimation = async (query: string): Promise<FoodItem | null> => {
  if (!process.env.API_KEY) return null;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Estimate the nutritional content for "${query}". Provide typical serving calories, protein, carbs, and fats. Also provide these values per 100g.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            calories: { type: Type.NUMBER, description: "Calories per typical serving" },
            protein: { type: Type.NUMBER, description: "Protein grams per typical serving" },
            carbs: { type: Type.NUMBER, description: "Carbs grams per typical serving" },
            fats: { type: Type.NUMBER, description: "Fats grams per typical serving" },
            caloriesPer100g: { type: Type.NUMBER, description: "Calories per 100 grams of this food" },
            proteinPer100g: { type: Type.NUMBER, description: "Protein grams per 100 grams of this food" },
            carbsPer100g: { type: Type.NUMBER, description: "Carbs grams per 100 grams of this food" },
            fatsPer100g: { type: Type.NUMBER, description: "Fats grams per 100 grams of this food" },
            unit: { type: Type.STRING, description: "Typical serving unit like 'bowl' or 'piece'" },
            category: { type: Type.STRING }
          },
          required: ["name", "calories", "protein", "carbs", "fats", "caloriesPer100g", "proteinPer100g", "carbsPer100g", "fatsPer100g", "unit", "category"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    if (result.name && result.calories) {
      return {
        id: `ai-${Date.now()}`,
        name: result.name,
        calories: result.calories,
        protein: result.protein,
        carbs: result.carbs,
        fats: result.fats,
        caloriesPer100g: result.caloriesPer100g,
        proteinPer100g: result.proteinPer100g,
        carbsPer100g: result.carbsPer100g,
        fatsPer100g: result.fatsPer100g,
        unit: result.unit || 'serving',
        category: result.category || 'AI Estimate'
      };
    }
    return null;
  } catch (error) {
    console.error("Gemini AI failed:", error);
    return null;
  }
};
