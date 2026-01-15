"use server";

import { detectCurrency } from "@/lib/currency";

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

        // Call Grok API
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'llama-3.1-8b-instant',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7,
            }),
        });

        if (!response.ok) {
            const errText = await response.text();
            throw new Error(`Grok API error ${response.status}: ${errText}`);
        }

        const data = await response.json();
        const text = data.choices?.[0]?.message?.content ?? '';

        const jsonStart = text.indexOf('{');
        const jsonEnd = text.lastIndexOf('}') + 1;

        if (jsonStart === -1 || jsonEnd === 0) {
            throw new Error("Invalid response format from AI");
        }

        const jsonString = text.slice(jsonStart, jsonEnd);
        return JSON.parse(jsonString);
    } catch (error: any) {
        console.error("Grok Hotel Search Error:", error);
        throw new Error(error.message || "Failed to find hotels");
    }
}
