export type Place = {
    id: string;
    name: string;
    type: 'visit' | 'food' | 'transport' | 'hotel';
    time: string;
    cost: number;
    description?: string;
    lat?: number;
    lng?: number;
    address?: string;
};

export type DayItinerary = {
    day: number;
    places: Place[];
};

export interface HotelOption {
    id: string;
    name: string;
    rating: number;
    pricePerNight: number;
    address: string;
    image: string;
    description?: string; // Optional description
    roomConfiguration?: string; // e.g. "1 Triple Room" or "2 Double Rooms"
    lat?: number;
    lng?: number;
}
