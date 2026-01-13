"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";

export async function debugGeminiAction() {
    const apiKey = process.env.GEMINI_API_KEY;

    const debugInfo = {
        env: {
            present: !!apiKey,
            length: apiKey?.length || 0,
            preview: apiKey ? `${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}` : "None"
        },
        models: {} as Record<string, string>
    };

    if (!apiKey) return debugInfo;

    const genAI = new GoogleGenerativeAI(apiKey);
    const testModels = ["gemini-2.0-flash", "gemini-2.0-flash-exp", "gemini-1.5-flash", "gemini-1.5-pro"];

    for (const m of testModels) {
        try {
            const model = genAI.getGenerativeModel({ model: m });
            const result = await model.generateContent("Keep your answer extremely short. Say 'Ready'.");
            const response = await result.response;
            debugInfo.models[m] = `SUCCESS: ${response.text()}`;
        } catch (e: any) {
            debugInfo.models[m] = `ERROR ${e.status || ""}: ${e.message || "Unknown error"}`;
        }
    }

    return debugInfo;
}
