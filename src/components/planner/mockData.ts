import { DayItinerary, HotelOption } from "./types";

export const MOCK_BANGALORE_ITINERARY: DayItinerary[] = [
    {
        day: 1,
        places: [
            { id: '1', name: 'Lalbagh Botanical Garden', type: 'visit', time: '09:00 AM', cost: 50, description: 'Historical garden.', lat: 12.9507, lng: 77.5848 },
            { id: '2', name: 'MTR (Mavalli Tiffin Room)', type: 'food', time: '01:00 PM', cost: 500, description: 'Legendary South Indian vegetarian food.', lat: 12.954605, lng: 77.585500 },
            { id: '3', name: 'Bangalore Palace', type: 'visit', time: '03:00 PM', cost: 250, description: 'Tudor-style architecture.', lat: 12.9988, lng: 77.5921 },
            { id: '4', name: 'Auto to Commercial St.', type: 'transport', time: '05:30 PM', cost: 150, description: 'Travel', lat: 12.9822, lng: 77.6083 },
            { id: '5', name: 'Commercial Street', type: 'visit', time: '06:00 PM', cost: 0, description: 'Shopping.', lat: 12.9822, lng: 77.6083 },
        ]
    },
    {
        day: 2,
        places: [
            { id: '6', name: 'Cubbon Park', type: 'visit', time: '08:00 AM', cost: 0, description: 'Green lung.', lat: 12.9779, lng: 77.5952 },
            { id: '7', name: 'Metro to Museum', type: 'transport', time: '10:30 AM', cost: 40, description: 'Metro Ride', lat: 12.9757, lng: 77.5991 },
            { id: '8', name: 'Visvesvaraya Museum', type: 'visit', time: '11:00 AM', cost: 80, description: 'Science museum.', lat: 12.9754, lng: 77.5966 },
            { id: '9', name: 'UB City', type: 'food', time: '01:00 PM', cost: 1500, description: 'Luxury dining.', lat: 12.9719, lng: 77.5959 },
        ]
    }
];

export const MOCK_HOTELS: HotelOption[] = [
    // { id: 'h1', name: 'The Oberoi', rating: 5, pricePerNight: 12000, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000' },
    // { id: 'h2', name: 'St. Marks Hotel', rating: 4, pricePerNight: 5000, image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&q=80&w=1000' },
    // { id: 'h3', name: 'Empire Suites', rating: 3, pricePerNight: 2500, image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&q=80&w=1000' },
];

export const MOCK_SEARCH_SUGGESTIONS = [
    { name: 'Wonderla Amusement Park', type: 'visit', estimatedCost: 1500 },
    { name: 'Bannerghatta National Park', type: 'visit', estimatedCost: 400 },
    { name: 'Tipu Sultan Summer Palace', type: 'visit', estimatedCost: 20 },
    { name: 'Nandi Hills', type: 'visit', estimatedCost: 0 },
    { name: 'Vidyarthi Bhavan', type: 'food', estimatedCost: 200 },
    { name: 'Truffles', type: 'food', estimatedCost: 600 },
    { name: 'Hard Rock Cafe', type: 'food', estimatedCost: 1500 },
    { name: 'Uber Premier', type: 'transport', estimatedCost: 400 },
    { name: 'Namma Metro Card', type: 'transport', estimatedCost: 100 },
    { name: 'Airport Taxi', type: 'transport', estimatedCost: 1200 },
];

export const MOCK_FOUND_HOTELS: HotelOption[] = [
    { id: 'fh1', name: 'Grand Mercure Bangalore', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000', pricePerNight: 8500, rating: 5, address: 'Koramangala 3rd Block', lat: 12.9279, lng: 77.6271 },
    { id: 'fh2', name: 'Lemon Tree Premier', image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&q=80&w=1000', pricePerNight: 6200, rating: 4, address: 'Ulsoor Lake', lat: 12.9815, lng: 77.6189 },
    { id: 'fh3', name: 'Vivanta Bengaluru', image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1000', pricePerNight: 11000, rating: 5, address: 'Residency Road', lat: 12.9734, lng: 77.6136 },
    { id: 'fh4', name: 'Ibis Bengaluru', image: 'https://images.unsplash.com/photo-1571896349842-6e53ce41e887?auto=format&fit=crop&q=80&w=1000', pricePerNight: 4500, rating: 3, address: 'Hosur Road', lat: 12.9569, lng: 77.6235 },
    { id: 'fh5', name: 'The Oberoi', image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=1000', pricePerNight: 22000, rating: 5, address: 'MG Road', lat: 12.9727, lng: 77.6167 },
    { id: 'fh6', name: 'St. Mark\'s Hotel', image: 'https://images.unsplash.com/photo-1455587734955-081b22074882?auto=format&fit=crop&q=80&w=1000', pricePerNight: 7800, rating: 4, address: 'St. Marks Road', lat: 12.9716, lng: 77.6011 },
];
