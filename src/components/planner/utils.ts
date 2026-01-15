import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Place } from "./types";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const recalculateDayTimes = (places: Place[]): Place[] => {
    let currentTime = new Date();
    currentTime.setHours(9, 0, 0, 0); // Start at 9:00 AM

    return places.map(place => {
        const timeStr = currentTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

        // Increment for next place
        let durationMinutes = 120; // default visit 2h
        if (place.type === 'food') durationMinutes = 90; // 1.5h
        if (place.type === 'transport') durationMinutes = 45; // 45m

        currentTime.setMinutes(currentTime.getMinutes() + durationMinutes);

        return { ...place, time: timeStr };
    });
};

// Re-export currency utilities for convenience
export { detectCurrency, formatCurrency, getCurrencySymbol, getCurrencyCode } from "@/lib/currency";
