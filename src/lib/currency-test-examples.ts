/**
 * Currency Detection Test Examples
 * 
 * This file demonstrates how the AI automatically detects and applies
 * the correct currency based on the destination.
 */

// Example 1: Indian Destination
const mumbaiExample = {
    destination: "Mumbai, India",
    expectedCurrency: "INR",
    expectedSymbol: "₹",
    samplePrices: {
        hotel: "₹3,500/night",
        food: "₹500/meal",
        transport: "₹200/ride",
        entry: "₹300/ticket"
    }
};

// Example 2: US Destination
const newYorkExample = {
    destination: "New York, USA",
    expectedCurrency: "USD",
    expectedSymbol: "$",
    samplePrices: {
        hotel: "$200/night",
        food: "$30/meal",
        transport: "$15/ride",
        entry: "$25/ticket"
    }
};

// Example 3: Japanese Destination
const tokyoExample = {
    destination: "Tokyo, Japan",
    expectedCurrency: "JPY",
    expectedSymbol: "¥",
    samplePrices: {
        hotel: "¥15,000/night",
        food: "¥2,000/meal",
        transport: "¥500/ride",
        entry: "¥1,500/ticket"
    }
};

// Example 4: UAE Destination
const dubaiExample = {
    destination: "Dubai, UAE",
    expectedCurrency: "AED",
    expectedSymbol: "د.إ",
    samplePrices: {
        hotel: "د.إ500/night",
        food: "د.إ100/meal",
        transport: "د.إ50/ride",
        entry: "د.إ75/ticket"
    }
};

// Example 5: European Destination
const parisExample = {
    destination: "Paris, France",
    expectedCurrency: "EUR",
    expectedSymbol: "€",
    samplePrices: {
        hotel: "€150/night",
        food: "€25/meal",
        transport: "€10/ride",
        entry: "€15/ticket"
    }
};

// Example 6: UK Destination
const londonExample = {
    destination: "London, UK",
    expectedCurrency: "GBP",
    expectedSymbol: "£",
    samplePrices: {
        hotel: "£120/night",
        food: "£20/meal",
        transport: "£8/ride",
        entry: "£12/ticket"
    }
};

/**
 * How to Test:
 * 
 * 1. Open the WanderPlan app
 * 2. Enter one of the destinations above
 * 3. Generate the itinerary
 * 4. Verify that all prices are shown in the expected currency
 * 5. Check the Budget Tracker, Hotel Card, and Itinerary sections
 * 
 * The AI will automatically:
 * - Detect the destination's country/region
 * - Determine the local currency
 * - Return all prices in that currency
 * - Display the correct currency symbol throughout the app
 */

export const testExamples = [
    mumbaiExample,
    newYorkExample,
    tokyoExample,
    dubaiExample,
    parisExample,
    londonExample
];
