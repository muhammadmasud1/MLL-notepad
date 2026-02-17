
import { GoogleGenAI, Type } from "@google/genai";
import { Word } from "../types";

const AI_MODEL = "gemini-3-flash-preview";

export const extractWordsFromPDF = async (pdfBase64: string): Promise<Partial<Word>[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Extract vocabulary from this PDF. 
    The PDF contains Chinese words (Hanzi), their Pinyin (with tone marks), and Bangla meanings. 
    It also contains example sentences for each word.
    
    CRITICAL: 
    - Preserve all Chinese characters (Hanzi) exactly.
    - Preserve correct Pinyin with tone marks (e.g., yuànyì).
    - Preserve correct Bangla text without corruption.
    - Format output as a JSON array where each object has keys: word, pinyin, meaning_bn, and sentences (an array of hanzi, pinyin, meaning_bn).
  `;

  try {
    const response = await ai.models.generateContent({
      model: AI_MODEL,
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: pdfBase64,
                mimeType: "application/pdf"
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING, description: "The Hanzi representation of the word" },
              pinyin: { type: Type.STRING, description: "The Pinyin representation with tone marks" },
              meaning_bn: { type: Type.STRING, description: "The Bangla meaning" },
              sentences: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hanzi: { type: Type.STRING },
                    pinyin: { type: Type.STRING },
                    meaning_bn: { type: Type.STRING }
                  },
                  required: ["hanzi", "pinyin", "meaning_bn"]
                }
              }
            },
            required: ["word", "pinyin", "meaning_bn"]
          }
        }
      }
    });

    const rawJson = JSON.parse(response.text || "[]");
    
    // Fixed: Corrected the mapping to ensure example sentences match the app's internal bangla property
    return rawJson.map((item: any) => ({
      hanzi: item.word,
      pinyin: item.pinyin,
      bangla: item.meaning_bn,
      examples: (item.sentences || []).map((s: any) => ({
        hanzi: s.hanzi,
        pinyin: s.pinyin,
        bangla: s.meaning_bn
      }))
    }));
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw new Error("Failed to extract data from PDF. Please ensure the file is valid.");
  }
};
