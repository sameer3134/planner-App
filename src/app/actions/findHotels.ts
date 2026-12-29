"use server";

import { detectCurrency } from "@/lib/currency";
import { hotelsFormat } from "@/lib/aiSchemas";
import { askGroqForJson } from "@/lib/groq";

export async function findHotelsAction(
    destination: string,
    minBudget: number,
    maxBudget: number,
    roomType: string,
    travelers: number,
    requirements: string
) {
    const apiKey = process.env.GROK_API_KEY;
    if (!apiKey) throw new Error("API Key missing");

    // Detect currency for the destination
    const currencyInfo = detectCurrency(destination);
    const currencySymbol = currencyInfo.symbol;
    const currencyCode = currencyInfo.code;

    try {
        const prompt = `
            You are a hotel booking expert.
            Find 5 hotel options in ${destination} that match these criteria:
            - Budget Range per Night: ${currencySymbol}${minBudget} - ${currencySymbol}${maxBudget} (Total for ${travelers} travelers)
            - Room Preference: ${roomType}
            - Number of Travelers: ${travelers}
            - Specific Requirements: ${requirements || "None"}

            Determine the best room configuration for ${travelers} people (e.g., "1 Triple Room", "2 Double Rooms", "1 Family Suite").
            Prices must be completely realistic for ${destination} in ${currencyCode}.

            Return a valid JSON object strictly following this schema:
            {
                "hotels": [
                    {
                        "id": string (unique),
                        "name": string,
                        "rating": number (0-5),
                        "pricePerNight": number (Total price for all rooms/travelers per night in ${currencyCode}),
                        "address": string,
                        "description": string (short highlight),
                        "roomConfiguration": string (e.g. "1 x Triple Room"),
                        "image": string (use "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800" if unknown),
                        "lat": number,
                        "lng": number
                    }
                ]
            }

             Rules:
            1. Strictly respect the budget range.
            2. Provide real hotels with accurate coordinates.
            3. Ensure the room configuration makes sense for ${travelers} people.
            4. All prices must be in ${currencyCode} (${currencySymbol}).
        `;

        return await askGroqForJson(apiKey, prompt, hotelsFormat);
    } catch (error: any) {
        console.error("Grok Hotel Search Error:", error);
        throw new Error(error.message || "Failed to find hotels");
    }
}
