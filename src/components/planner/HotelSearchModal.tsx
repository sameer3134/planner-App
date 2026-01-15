import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HotelOption } from './types';
import { cn, detectCurrency, formatCurrency } from './utils';
import { MOCK_FOUND_HOTELS } from './mockData';
import { MapComponent } from './MapComponent';
import { findHotelsAction } from '@/app/actions/findHotels';
import { Loader2 } from 'lucide-react';

interface HotelSearchModalProps {
    showHotelModal: boolean;
    setShowHotelModal: (val: boolean) => void;
    isSearchingHotels: boolean;
    setIsSearchingHotels: (val: boolean) => void;
    minBudget: number;
    setMinBudget: (val: number) => void;
    maxBudget: number;
    setMaxBudget: (val: number) => void;
    roomType: string;
    setRoomType: (val: string) => void;
    destination: string;
    setFoundHotels: (hotels: HotelOption[]) => void;
    foundHotels: HotelOption[];
    setSelectedHotel: (hotel: HotelOption) => void;
    travelers: number;
    currencyCode?: string;
}

export const HotelSearchModal: React.FC<HotelSearchModalProps> = ({
    showHotelModal,
    setShowHotelModal,
    isSearchingHotels,
    setIsSearchingHotels,
    minBudget,
    setMinBudget,
    maxBudget,
    setMaxBudget,
    roomType,
    setRoomType,
    destination,
    setFoundHotels,
    foundHotels,
    setSelectedHotel,
    travelers,
    currencyCode
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [requirements, setRequirements] = useState("");
    const currencyInfo = detectCurrency(destination, currencyCode);
    const currencySymbol = currencyInfo.symbol;

    const handleSearch = async () => {
        setIsLoading(true);
        try {
            const result = await findHotelsAction(destination || "India", minBudget, maxBudget, roomType, travelers, requirements);
            if (result && result.hotels) {
                setFoundHotels(result.hotels);
                setIsSearchingHotels(true);
            }
        } catch (error) {
            console.error("Hotel search failed", error);
            // Fallback to mock data on error if wanted, or just alert
            alert("Failed to fetch hotels from AI. Trying mock data.");
            setFoundHotels(MOCK_FOUND_HOTELS);
            setIsSearchingHotels(true);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {showHotelModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className={cn(
                            "bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full overflow-hidden border border-zinc-200 dark:border-zinc-800 transition-all duration-500 flex flex-col modal-scroll-container",
                            isSearchingHotels ? "max-w-5xl h-[90vh] lg:h-[80vh]" : "max-w-lg max-h-[90vh]"
                        )}
                    >
                        <div className="p-4 lg:p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50 shrink-0">
                            <div className="pr-8">
                                <h3 className="text-base lg:text-lg font-bold text-zinc-900 dark:text-zinc-100">{isSearchingHotels ? 'Select Hotel' : 'Find Accommodation'}</h3>
                                <p className="text-xs lg:text-sm text-zinc-500 truncate">{isSearchingHotels ? 'We found these matches' : 'Tell us your preferences'}</p>
                            </div>
                            <button
                                onClick={() => { setShowHotelModal(false); setIsSearchingHotels(false); }}
                                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors absolute right-4 top-4 lg:static"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            {!isSearchingHotels ? (
                                <>
                                    <div className="p-4 lg:p-6 space-y-6">
                                        <div className="space-y-4">
                                            <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Budget Range (per night)</label>

                                            {/* Visual Range Slider */}
                                            <div className="space-y-4 pt-2">
                                                <div className="relative w-full h-4 flex items-center select-none">
                                                    {/* Track Background */}
                                                    <div className="absolute w-full h-2 bg-zinc-200 dark:bg-zinc-700 rounded-lg overflow-hidden">
                                                        {/* Active Range Highlight */}
                                                        <div
                                                            className="h-full bg-blue-500 absolute transition-all"
                                                            style={{
                                                                left: `${((minBudget - 10) / (50000 - 10)) * 100}%`,
                                                                right: `${100 - ((maxBudget - 10) / (50000 - 10)) * 100}%`
                                                            }}
                                                        />
                                                    </div>

                                                    {/* Min Input */}
                                                    <input
                                                        type="range"
                                                        min="10"
                                                        max="50000"
                                                        step="10"
                                                        value={minBudget}
                                                        onChange={(e) => {
                                                            const val = Math.min(Number(e.target.value), maxBudget - 100);
                                                            setMinBudget(val);
                                                        }}
                                                        className="absolute w-full h-2 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-500 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-md z-30"
                                                    />

                                                    {/* Max Input */}
                                                    <input
                                                        type="range"
                                                        min="10"
                                                        max="50000"
                                                        step="10"
                                                        value={maxBudget}
                                                        onChange={(e) => {
                                                            const val = Math.max(Number(e.target.value), minBudget + 100);
                                                            setMaxBudget(val);
                                                        }}
                                                        className="absolute w-full h-2 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-500 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-md z-40"
                                                    />
                                                </div>
                                                <div className="flex justify-between text-[10px] text-zinc-400 font-medium">
                                                    <span>{formatCurrency(10, currencyInfo)}</span>
                                                    <span>{formatCurrency(50000, currencyInfo)}</span>
                                                </div>
                                            </div>

                                            {/* Inputs */}
                                            <div className="flex items-center gap-4">
                                                <div className="flex-1 relative">
                                                    <span className="absolute left-3 top-2.5 text-zinc-400 text-sm">{currencySymbol}</span>
                                                    <input
                                                        type="number"
                                                        value={minBudget}
                                                        onChange={(e) => setMinBudget(Number(e.target.value))}
                                                        className="w-full pl-7 pr-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm outline-none focus:border-blue-500"
                                                        placeholder="Min"
                                                    />
                                                </div>
                                                <div className="text-zinc-300">-</div>
                                                <div className="flex-1 relative">
                                                    <span className="absolute left-3 top-2.5 text-zinc-400 text-sm">{currencySymbol}</span>
                                                    <input
                                                        type="number"
                                                        value={maxBudget}
                                                        onChange={(e) => setMaxBudget(Number(e.target.value))}
                                                        className="w-full pl-7 pr-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm outline-none focus:border-blue-500"
                                                        placeholder="Max"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Room Type</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {['Standard', 'Deluxe', 'Super Deluxe', 'Suite'].map((type) => (
                                                    <button
                                                        key={type}
                                                        onClick={() => setRoomType(type)}
                                                        className={cn(
                                                            "py-2.5 rounded-xl border text-xs lg:text-sm font-medium transition-all flex items-center justify-center gap-2",
                                                            roomType === type
                                                                ? "border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                                                                : "border-zinc-200 dark:border-zinc-700 hover:border-blue-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                                                        )}
                                                    >
                                                        {type}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Specific Requirements</label>
                                            <textarea
                                                className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all resize-none h-24"
                                                placeholder="e.g. Near city center, pool required, family friendly..."
                                                value={requirements}
                                                onChange={(e) => setRequirements(e.target.value)}
                                            ></textarea>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col lg:h-full">
                                    <div className="flex-1 lg:overflow-hidden grid grid-cols-1 lg:grid-cols-2 h-full">
                                        {/* List */}
                                        <div className="overflow-y-auto p-4 space-y-3 dark:bg-zinc-900 lg:h-full">
                                            {foundHotels.map(hotel => (
                                                <div
                                                    key={hotel.id}
                                                    onClick={() => {
                                                        setSelectedHotel(hotel);
                                                        setShowHotelModal(false);
                                                        setIsSearchingHotels(false);
                                                    }}
                                                    className="flex gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 cursor-pointer transition-all group"
                                                >
                                                    <img
                                                        src={hotel.image && hotel.image.startsWith('http') ? hotel.image : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000'}
                                                        onError={(e) => {
                                                            const target = e.target as HTMLImageElement;
                                                            if (target.src !== 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000') {
                                                                target.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000';
                                                            }
                                                        }}
                                                        className="w-16 h-16 lg:w-20 lg:h-20 rounded-lg object-cover bg-zinc-200 shrink-0"
                                                        alt={hotel.name}
                                                    />
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-bold text-xs lg:text-sm text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-600">{hotel.name}</h4>
                                                        <div className="flex items-center gap-1 text-[10px] lg:text-xs text-amber-500 mt-1">
                                                            {Array(Math.max(0, Math.min(5, Math.floor(hotel.rating || 0)))).fill(0).map((_, i) => <span key={i}>★</span>)}
                                                        </div>
                                                        <p className="text-[10px] lg:text-xs text-zinc-500 mt-1 truncate">{hotel.address}</p>
                                                        <div className="mt-2 font-bold text-xs lg:text-sm text-zinc-700 dark:text-zinc-300">
                                                            {formatCurrency(hotel.pricePerNight, currencyInfo)} <span className="text-[10px] lg:text-xs font-normal text-zinc-400">/ night ({travelers > 1 ? `${travelers} guests` : '1 guest'})</span>
                                                        </div>
                                                        {hotel.roomConfiguration && (
                                                            <div className="mt-1 text-[10px] lg:text-xs text-blue-600 dark:text-blue-400 font-medium bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md inline-block">
                                                                {hotel.roomConfiguration}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        {/* Map */}
                                        <div className="h-[250px] lg:h-full bg-zinc-100 relative border-l border-zinc-200 dark:border-zinc-800">
                                            <MapComponent
                                                destination={destination || "India"}
                                                showRoute={false}
                                                currencyCode={currencyCode}
                                                // Convert found hotels to 'Place' format for the map
                                                places={foundHotels.map(h => ({
                                                    id: h.id,
                                                    name: h.name,
                                                    type: 'hotel',
                                                    cost: h.pricePerNight,
                                                    description: h.address,
                                                    address: h.address,
                                                    lat: (h as any).lat || 0, // Ensure these are passed from the AI
                                                    lng: (h as any).lng || 0,
                                                    time: ''
                                                }))}
                                                className="w-full h-full"
                                            />
                                            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-3 py-2 rounded-lg text-[10px] font-medium shadow-sm pointer-events-none">
                                                {foundHotels.length} hotels found nearby
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-4 lg:p-6 bg-zinc-50 dark:bg-zinc-900/50 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-3 shrink-0">
                            <button
                                onClick={() => setShowHotelModal(false)}
                                className="px-4 py-2 text-xs lg:text-sm font-medium text-zinc-600 hover:bg-zinc-200/50 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            {!isSearchingHotels && (
                                <button
                                    onClick={handleSearch}
                                    disabled={isLoading}
                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs lg:text-sm font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Reading Reviews...
                                        </>
                                    ) : (
                                        "Find Hotels"
                                    )}
                                </button>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
