"use server";



export async function generateItineraryAction(destination: string, duration: number, travelers: number = 1, dateRange?: { start: string, end: string }) {
    const apiKey = process.env.GROK_API_KEY;
    if (!apiKey) throw new Error("API Key missing");

    // GoogleGenerativeAI removed; using Grok API

    try {
        // Using Gemini Pro (Stable, widely available model with free tier)
        // const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const datePrompt = dateRange && dateRange.start ? `Travel Dates: ${dateRange.start} to ${dateRange.end}.` : `Duration: ${duration} Days.`;

        const prompt = `
            You are a professional travel planner. 
            Generate a detailed travel itinerary for ${duration} days in ${destination}.
            ${datePrompt}
            Number of Travelers: ${travelers}.
            
            The response must be a JSON object that strictly follows this schema:
            {
                "itinerary": [
                    {
                        "day": number,
                        "places": [
                            {
                                "id": string,
                                "name": string,
                                "type": "visit" | "food" | "transport",
                                "time": string,
                                "cost": number,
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
                        "pricePerNight": number (in INR, total per night for ${travelers} travelers),
                        "address": string,
                        "image": string (use placeholder like "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800")
                    }
                ]
            }

            Rules:
            1. PROVIDE A FULL DAY PLAN (Morning to Night). Start approx 8:00 AM, end approx 10:00 PM.
            2. Structure the day logically:
               - Morning Activity
               - Lunch (Suggestion)
               - Afternoon Activity
               - Evening/Night Activity
               - Dinner (Suggestion)
               - Return to Hotel
            3. OPTIMIZE TIME: Group nearby places together to minimize travel time.
            4. TIMINGS: Provide realistic time slots (e.g., "09:00 AM - 11:00 AM").
            5. Include 3-5 hotel recommendations for ${destination}, prioritizing budget options.
            6. Hotel prices must be budget-friendly (target range: ₹500 - ₹${travelers * 3500} INR).
            7. Use actual hotel names and real places from ${destination}.
            8. Cost must be in INR. Estimate per-person costs.
            9. Provide accurate latitude (lat) and longitude (lng) for each place.
            10. Return ONLY valid JSON.
        `;

        // Call Grok API instead of Gemini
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

        // Robust JSON extraction
        const jsonStart = text.indexOf('{');
        const jsonEnd = text.lastIndexOf('}') + 1;

        if (jsonStart === -1 || jsonEnd === 0) {
            throw new Error('Invalid response format from Grok');
        }

        const jsonString = text.slice(jsonStart, jsonEnd);
        return JSON.parse(jsonString);
    } catch (error: any) {
        console.error('Grok Error:', error);
        throw new Error(error.message || 'Failed to generate itinerary');
    }
}
