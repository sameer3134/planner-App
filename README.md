

Thought for 1s




To turn WanderPlan from a beautiful prototype into a fully functional live product, you need to integrate specific APIs that handle the "Brain," the "Data," and the "Storage."

Here is the breakdown of the exact APIs you need:

1. The "Genius" (AI & Itinerary Generation)
Since users want a "Design your journey in seconds" experience, you need an AI to generate the actual schedule.

Google Gemini API (Recommended): Great for multimodal travel data and very fast.
OpenAI API (GPT-4o): Excellent for highly structured JSON responses (perfect for our 
DayItinerary
 type).
Use for: Generating the initial 3-7 day plan based on the destination.
2. The "Eyes" (Maps & Location Data)
For the map on the right and the search input suggestions.

Google Maps Platform:
Maps SDK: To display the interactive map with pins.
Places API: For the "Search for places" autocomplete and to get ratings/photos/opening hours of spots.
Distance Matrix API: To calculate travel time between activities (to make your "Time Recalculation" accurate).
3. The "Stay" (Hotel Search)
To make the "Hotel Preference Modal" work with real prices and availability.

Amadeus for Developers API: Provides real-time hotel searching, prices, and room availability.
RapidAPI (Booking.com or TripAdvisor API): Good fallback if you want specific reviews or photos.
Use for: Populating the 
HotelSearchModal
 with real hotels in the chosen city.
4. The "Photos" (Visual Aesthetics)
To make the Dashboard and Itinerary look premium with real images.

Unsplash API: To get high-quality "Hero" images of cities (like the Paris/Tokyo images in your Dashboard).
Google Places Photos: To get specific photos of the restaurants and landmarks in the itinerary.
5. The "Brain & Memory" (Auth & Database)
To make "Save Plan" and "Sign In" actually store data forever.

Supabase (Recommended):
Auth: Handles the Login/Signup flow.
PostgreSQL Database: To store the itinerary JSON and budget data for every user.
Clerk: If you want an even easier, "no-code" style authentication UI.