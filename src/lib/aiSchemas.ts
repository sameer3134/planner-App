// Strict JSON schemas for Groq Structured Outputs: the model can only return this shape.
const str = { type: 'string' };
const num = { type: 'number' };

const obj = (properties: Record<string, object>) => ({
    type: 'object',
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
});

const list = (items: object) => ({ type: 'array', items });

const format = (name: string, schema: object) => ({
    type: 'json_schema',
    json_schema: { name, strict: true, schema },
});

const hotel = { id: str, name: str, rating: num, pricePerNight: num, address: str, image: str };

export const itineraryFormat = format('itinerary', obj({
    currency: str,
    itinerary: list(obj({
        day: num,
        places: list(obj({
            id: str,
            name: str,
            type: { type: 'string', enum: ['visit', 'food', 'transport'] },
            time: str,
            cost: num,
            description: str,
            lat: num,
            lng: num,
        })),
    })),
    hotels: list(obj(hotel)),
}));

export const hotelsFormat = format('hotels', obj({
    hotels: list(obj({ ...hotel, description: str, roomConfiguration: str, lat: num, lng: num })),
}));
