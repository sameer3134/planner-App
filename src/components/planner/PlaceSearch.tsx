import React, { useRef, useEffect, useState } from 'react';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import { Search, Loader2 } from 'lucide-react';

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
const LIBRARIES: ("places" | "geometry" | "drawing" | "visualization")[] = ['places', 'geometry'];

interface PlaceSearchProps {
    value: string;
    onChange: (val: string) => void;
    onPlaceSelect?: (place: google.maps.places.PlaceResult) => void;
    placeholder?: string;
    className?: string;
    types?: string[]; // e.g. ['(cities)'] for destination, or ['establishment'] for places
    onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

export const PlaceSearch: React.FC<PlaceSearchProps> = ({
    value,
    onChange,
    onPlaceSelect,
    placeholder = "Search...",
    className = "",
    types,
    onKeyDown
}) => {
    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: GOOGLE_MAPS_API_KEY,
        libraries: LIBRARIES
    });

    const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);

    const onLoad = (autocomplete: google.maps.places.Autocomplete) => {
        setAutocomplete(autocomplete);
    };

    const onPlaceChanged = () => {
        if (autocomplete) {
            const place = autocomplete.getPlace();
            if (place && place.name) {
                // If user selected from dropdown, update value to name
                onChange(place.name); // Or place.formatted_address? name is usually better for short inputs
                if (onPlaceSelect) {
                    onPlaceSelect(place);
                }
            }
        }
    };

    // If script not loaded, fall back to simple input or show loading
    if (!isLoaded) {
        return (
            <div className="relative w-full">
                <input
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className={`${className} pr-8`}
                    disabled
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2">
                    <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full">
            <style jsx global>{`
                .pac-container {
                    border-radius: 12px;
                    margin-top: 8px;
                    border: 1px solid #e5e7eb;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                    font-family: inherit;
                    z-index: 10000 !important;
                }
                .dark .pac-container {
                    background-color: #171717;
                    border-color: #262626;
                    color: white;
                }
                .pac-item {
                    padding: 12px 16px;
                    cursor: pointer;
                    font-size: 14px;
                    border-top: 1px solid #f3f4f6;
                    color: #374151;
                }
                .dark .pac-item {
                    border-top-color: #262626;
                    color: #d4d4d8;
                }
                .pac-item:hover {
                    background-color: #f9fafb;
                }
                .dark .pac-item:hover {
                    background-color: #262626;
                }
                .pac-item-query {
                    font-size: 14px;
                    color: #111827;
                    font-weight: 600;
                }
                .dark .pac-item-query {
                    color: white;
                }
                .pac-icon {
                    display: none;
                }
            `}</style>
            <Autocomplete
                onLoad={onLoad}
                onPlaceChanged={onPlaceChanged}
                options={{
                    fields: ["address_components", "geometry", "icon", "name", "photos", "types", "formatted_address"],
                    types: types // strict bounds if needed
                }}
            >
                <input
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className={className}
                    onKeyDown={onKeyDown}
                />
            </Autocomplete>
        </div>
    );
};
