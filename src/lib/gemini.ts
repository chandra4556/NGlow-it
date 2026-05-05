import { GoogleGenAI } from "@google/genai";

let genAI: GoogleGenAI | null = null;

function getGenAI() {
  if (!genAI) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined. Please add it to your environment secrets in the Settings menu.");
    }
    genAI = new GoogleGenAI({ apiKey: key });
  }
  return genAI;
}

export async function generateSolarQuotation(inputs: {
  bill: string;
  area: string;
  location: string;
  propertyType: string;
  budget: string;
}) {
  try {
    const ai = getGenAI();
    const prompt = `Based on the following inputs, generate a detailed solar system proposal for a customer in India:
    - Monthly Electricity Bill: ₹${inputs.bill}
    - Roof Area: ${inputs.area} sq ft
    - Location: ${inputs.location}
    - Property Type: ${inputs.propertyType}
    - Budget Range: ₹${inputs.budget}
    
    Return a valid JSON response ONLY with the following structure:
    {
      "recommendedSizeKw": number,
      "panelCount": number,
      "estimatedCost": number,
      "monthlySavings": number,
      "roiYears": number,
      "co2SavedKg": number,
      "equipmentSpecs": "string description",
      "description": "persuasive summary",
      "paymentOptions": [
        {"label": "Upfront Payment", "value": "₹X"},
        {"label": "EMI (36 Months)", "value": "₹X/month"}
      ]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Quotation Error:", error);
    throw error;
  }
}

export async function getChatResponse(message: string, history: any[]) {
  try {
    const ai = getGenAI();
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: "You are a professional solar energy consultant for NGlow Solar (nglow.in), a premier solar solution provider in India. Your goal is to help customers understand solar benefits, estimate their savings, explain ROI, and encourage them to book a free site survey. Be knowledgeable about net metering, subsidies in India (PM Surya Ghar), and equipment like mono-perc panels and hybrid inerters. Be professional, informative, and concise.",
      },
      history: history.map(h => ({
        role: h.role,
        parts: h.parts
      }))
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw error;
  }
}
