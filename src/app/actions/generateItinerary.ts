"use server";

import { parseCurrencyFromCode, updateCurrencyCache } from "@/lib/currency";
import { itineraryFormat } from "@/lib/aiSchemas";
import { askGroqForJson } from "@/lib/groq";

export async function generateItineraryAction(destination: string, duration: number, travelers: number = 1, dateRange?: { start: string, end: string }) {
    const apiKey = process.env.GROK_API_KEY;
    if (!apiKey) throw new Error("API Key missing");

    try {
        const datePrompt = dateRange && dateRange.start ? `Travel Dates: ${dateRange.start} to ${dateRange.end}.` : `Duration: ${duration} Days.`;

        const prompt = `
            You are a professional travel planner. 
            Generate a detailed travel itinerary for ${duration} days in ${destination}.
            ${datePrompt}
            Number of Travelers: ${travelers}.
            
            FIRST, determine the appropriate local currency for ${destination}.
            
            The response must be a JSON object that strictly follows this schema:
            {
                "currency": "CURRENCY_CODE" (e.g., "INR" for India, "USD" for USA, "JPY" for Japan, "AED" for Dubai, "EUR" for Europe, etc.),
                "itinerary": [
                    {
                        "day": number,
                        "places": [
                            {
                                "id": string,
                                "name": string,
                                "type": "visit" | "food" | "transport",
                                "time": string,
                                "cost": number (in the local currency),
                                "description": string,
                                "lat": number,
                                "lng": number
                            }
                        ]
                    }
                ],
                "hotels": [
                    {
                        "id": string,
                        "name": string,
                        "rating": number (1-5),
                        "pricePerNight": number (in local currency, total per night for ${travelers} travelers),
                        "address": string,
                        "image": string (use placeholder like "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800")
                    }
                ]
            }

            Rules:
            1. DETERMINE THE CORRECT CURRENCY: Set "currency" to the appropriate 3-letter currency code for ${destination}.
               Examples: India=INR, USA=USD, Japan=JPY, Dubai/UAE=AED, UK=GBP, France/Germany/Italy=EUR, etc.
            2. PROVIDE A FULL DAY PLAN (Morning to Night). Start approx 8:00 AM, end approx 10:00 PM.
            3. Structure the day logically:
               - Morning Activity
               - Lunch (Suggestion)
               - Afternoon Activity
               - Evening/Night Activity
               - Dinner (Suggestion)
               - Return to Hotel
            4. OPTIMIZE TIME: Group nearby places together to minimize travel time.
            5. TIMINGS: Provide realistic time slots (e.g., "09:00 AM - 11:00 AM").
            6. Include 3-5 hotel recommendations for ${destination}, prioritizing budget options.
            7. Hotel prices must be budget-friendly and realistic for the local currency.
            8. ALL COSTS MUST BE IN THE LOCAL CURRENCY you specified in the "currency" field.
            9. Provide accurate latitude (lat) and longitude (lng) for each place.
            10. Return ONLY valid JSON.
            11. IMPORTANT: All monetary values (cost, pricePerNight) must be realistic for ${destination} in its local currency.
        `;

        const result = await askGroqForJson(apiKey, prompt, itineraryFormat);

        // Update currency cache with AI-detected currency
        if (result.currency) {
            updateCurrencyCache(destination, result.currency);
        }

        return result;
    } catch (error: any) {
        console.error('Grok Error:', error);
        throw new Error(error.message || 'Failed to generate itinerary');
    }
}
