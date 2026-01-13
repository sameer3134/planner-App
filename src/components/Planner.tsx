"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Navigation } from "lucide-react";

// Components
import { PlannerHeader } from "./planner/PlannerHeader";
import { ItinerarySection } from "./planner/ItinerarySection";
import { HotelCard } from "./planner/HotelCard";
import { BudgetTracker } from "./planner/BudgetTracker";
import { HotelSearchModal } from "./planner/HotelSearchModal";

import { MapComponent } from "./planner/MapComponent";

// Types & Data & Utils
import { DayItinerary, HotelOption, Place } from "./planner/types";
import { MOCK_BANGALORE_ITINERARY, MOCK_HOTELS } from "./planner/mockData";
import { cn, recalculateDayTimes } from "./planner/utils";
import { generateItineraryAction } from "@/app/actions/generateItinerary";
import { Loader2, Sparkles } from "lucide-react";

export default function Planner() {
    const [destination, setDestination] = useState("");
    const [duration, setDuration] = useState<number | string>(2);
    const [inputType, setInputType] = useState<'days' | 'dates'>('days');
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [travelers, setTravelers] = useState<number | string>(1);

    const [isGenerated, setIsGenerated] = useState(false);
    const [itinerary, setItinerary] = useState<DayItinerary[]>([]);
    const [activeDay, setActiveDay] = useState(1);

    const [selectedHotel, setSelectedHotel] = useState<HotelOption | null>(MOCK_HOTELS[0]);
    const [budget, setBudget] = useState(15000);
    const [totalCost, setTotalCost] = useState(0);
    const [isEditingBudget, setIsEditingBudget] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    const [breakdown, setBreakdown] = useState({ hotel: 0, food: 0, transport: 0, visit: 0 });

    const [newPlace, setNewPlace] = useState({ name: '', cost: 0, type: 'visit' as const });
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showHotelModal, setShowHotelModal] = useState(false);

    const [minBudget, setMinBudget] = useState(1000);
    const [maxBudget, setMaxBudget] = useState(15000);
    const [roomType, setRoomType] = useState('Deluxe');
    const [isSearchingHotels, setIsSearchingHotels] = useState(false);
    const [foundHotels, setFoundHotels] = useState<HotelOption[]>([]);

    const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);

    useEffect(() => {
        const durVal = Number(duration) || 0;
        const travVal = Number(travelers) || 1;
        console.log("Budget recalculation triggered", { selectedHotel: selectedHotel?.name, duration: durVal, travelers: travVal });
        let b = { hotel: 0, food: 0, transport: 0, visit: 0 };
        itinerary.forEach(day => {
            day.places.forEach(p => {
                // Costs for activities, food, and transport are typically per person
                const cost = p.cost * travVal;
                if (p.type === 'food') b.food += cost;
                else if (p.type === 'transport') b.transport += cost;
                else if (p.type === 'hotel') b.hotel += cost; // Usually hotels are handled separately below, but if 'hotel' type exists in places
                else b.visit += cost;
            });
        });

        // Hotel cost is usually per room/night. The AI returns 'pricePerNight' for the group (as requested in prompt)
        // So we just multiply by duration.
        const selectedHotelCost = selectedHotel ? selectedHotel.pricePerNight * durVal : 0;

        console.log("Hotel cost calculation:", { hotelName: selectedHotel?.name, pricePerNight: selectedHotel?.pricePerNight, duration: durVal, totalHotelCost: selectedHotelCost });
        b.hotel += selectedHotelCost;
        setBreakdown(b);
        const total = b.hotel + b.food + b.transport + b.visit;
        setTotalCost(total);
        // Always set budget to match total expenses
        setBudget(total);
        console.log("Final budget:", total, "Breakdown:", b);
    }, [itinerary, selectedHotel, duration, travelers]);

    useEffect(() => {
        const durVal = Number(duration) || 0;
        if (!isGenerated || durVal === 0) return;

        // Handle duration increase
        if (durVal > itinerary.length) {
            const newDays: DayItinerary[] = [];
            for (let i = itinerary.length + 1; i <= durVal; i++) {
                newDays.push({ day: i, places: [] });
            }
            setItinerary([...itinerary, ...newDays]);
        }
        // Handle duration decrease
        else if (durVal < itinerary.length && durVal > 0) {
            setItinerary(itinerary.slice(0, durVal));
            // If active day is beyond new duration, reset to day 1
            if (activeDay > durVal) {
                setActiveDay(1);
            }
        }
    }, [duration, isGenerated]);

    useEffect(() => {
        if (inputType === 'dates' && dateRange.start && dateRange.end) {
            const start = new Date(dateRange.start);
            const end = new Date(dateRange.end);
            const days = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
            if (days > 0 && days !== Number(duration)) setDuration(days);
        }
    }, [dateRange, inputType]);

    const handleGenerate = async () => {
        if (!destination) return;

        setIsGenerating(true);
        try {
            let calculatedDuration = duration;
            if (inputType === 'dates' && dateRange.start && dateRange.end) {
                const start = new Date(dateRange.start);
                const end = new Date(dateRange.end);
                calculatedDuration = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                setDuration(calculatedDuration);
            }

            const data = await generateItineraryAction(
                destination,
                Number(calculatedDuration) || 0,
                Number(travelers) || 1,
                (inputType === 'dates' && dateRange.start) ? dateRange : undefined
            );
            if (data && data.itinerary) {
                setItinerary(data.itinerary);

                // Set hotels from AI response
                if (data.hotels && data.hotels.length > 0) {
                    setFoundHotels(data.hotels);
                    setSelectedHotel(data.hotels[0]); // Auto-select first recommended hotel
                }

                setIsGenerated(true);
                setActiveDay(1);
            }
        } catch (error: any) {
            console.error("Failed to generate:", error);
            alert(`Travel Intelligence Error: ${error.message || "Unknown error"}. 
            
            Tip: Visit /debug to troubleshoot your API connection.`);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleReorder = (newOrder: Place[]) => {
        const timeUpdatedOrder = recalculateDayTimes(newOrder);
        setItinerary(prev => prev.map(day => (day.day === activeDay ? { ...day, places: timeUpdatedOrder } : day)));
    };

    const handleAddPlace = () => {
        if (!newPlace.name) return;
        setItinerary(prev => prev.map(day => {
            if (day.day === activeDay) {
                const rawPlaces = [...day.places, {
                    id: Math.random().toString(),
                    name: newPlace.name,
                    type: newPlace.type,
                    time: '...',
                    cost: Number(newPlace.cost),
                    description: 'Custom added place'
                }];
                return { ...day, places: recalculateDayTimes(rawPlaces) };
            }
            return day;
        }));
        setNewPlace({ name: '', cost: 0, type: 'visit' });
    };

    const handleRemovePlace = (placeId: string) => {
        setItinerary(prev => prev.map(day => {
            if (day.day === activeDay) {
                const filtered = day.places.filter(p => p.id !== placeId);
                return { ...day, places: recalculateDayTimes(filtered) };
            }
            return day;
        }));
    };

    const getDayLabel = (dayNum: number) => {
        if (inputType === 'dates' && dateRange.start) {
            const date = new Date(dateRange.start);
            date.setDate(date.getDate() + (dayNum - 1));
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
        return `Day ${dayNum}`;
    };

    if (!isGenerated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-4 relative">
                {/* Sign In Button */}
                <div className="absolute top-8 right-8">
                    <Link href="/auth/login">
                        <button className="text-sm font-bold text-zinc-600 dark:text-zinc-400 hover:text-blue-600 transition-colors bg-white dark:bg-neutral-900 px-6 py-2.5 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
                            Sign In
                        </button>
                    </Link>
                </div>

                {isGenerating ? (
                    <div className="text-center animate-in fade-in zoom-in duration-500">
                        <div className="relative w-24 h-24 mx-auto mb-8">
                            <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping" />
                            <div className="relative w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-2xl">
                                <Sparkles className="w-10 h-10 animate-pulse" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-black mb-2">Curating your experience...</h2>
                        <p className="text-zinc-500 font-medium max-w-xs mx-auto">Our Travel Intelligence is analyzing millions of routes for the perfect trip.</p>
                        <div className="mt-8 flex items-center justify-center gap-2 text-blue-600 font-bold text-sm">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Crunching logistics</span>
                        </div>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-xl w-full text-center"
                    >
                        <h2 className="text-3xl lg:text-4xl font-bold mb-2">WanderPlan</h2>
                        <p className="text-sm lg:text-base text-neutral-500 mb-8 px-4">Design your perfect journey in seconds. Tailored itineraries for any destination.</p>

                        <div className="bg-white dark:bg-neutral-900 p-6 lg:p-10 rounded-[2rem] shadow-2xl border border-neutral-200 dark:border-neutral-800 mx-auto transition-all hover:shadow-blue-500/5">
                            <div className="flex flex-col gap-5">
                                <div className="space-y-2 text-left">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Where are you going?</label>
                                    <input
                                        value={destination}
                                        onChange={(e) => setDestination(e.target.value)}
                                        placeholder="e.g. Paris, Tokyo, Bangalore"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleGenerate();
                                            }
                                        }}
                                        className="w-full p-4 bg-neutral-100 dark:bg-neutral-800 rounded-xl outline-none border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-800 transition-all font-medium"
                                    />
                                </div>

                                <div className="flex flex-col gap-2">
                                    <div className="flex p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl">
                                        <button onClick={() => setInputType('days')} className={cn("flex-1 py-3 rounded-lg text-xs font-bold transition-all", inputType === 'days' ? "bg-white dark:bg-neutral-700 text-blue-600 shadow-sm" : "text-neutral-500 hover:text-neutral-700")}>Exact Days</button>
                                        <button onClick={() => setInputType('dates')} className={cn("flex-1 py-3 rounded-lg text-xs font-bold transition-all", inputType === 'dates' ? "bg-white dark:bg-neutral-700 text-blue-600 shadow-sm" : "text-neutral-500 hover:text-neutral-700")}>Specific Dates</button>
                                    </div>

                                    {inputType === 'days' ? (
                                        <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-1">
                                            <div className="space-y-2 text-left">
                                                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Duration</label>
                                                <input
                                                    type="number"
                                                    value={duration}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setDuration(val === '' ? '' : Number(val));
                                                    }}
                                                    placeholder="Days"
                                                    className="w-full p-4 bg-neutral-100 dark:bg-neutral-800 rounded-xl outline-none border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-800 transition-all font-medium"
                                                />
                                            </div>
                                            <div className="space-y-2 text-left">
                                                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Travelers</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={travelers}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setTravelers(val === '' ? '' : Number(val));
                                                    }}
                                                    placeholder="Travelers"
                                                    className="w-full p-4 bg-neutral-100 dark:bg-neutral-800 rounded-xl outline-none border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-800 transition-all font-medium"
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                                            <div className="space-y-2 text-left">
                                                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Travel Dates</label>
                                                <div className="flex gap-2">
                                                    <input type="date" value={dateRange.start} onChange={e => setDateRange({ ...dateRange, start: e.target.value })} className="flex-1 p-4 bg-neutral-100 dark:bg-neutral-800 rounded-xl outline-none text-xs font-medium focus:border-blue-500 focus:bg-white" />
                                                    <input type="date" value={dateRange.end} onChange={e => setDateRange({ ...dateRange, end: e.target.value })} className="flex-1 p-4 bg-neutral-100 dark:bg-neutral-800 rounded-xl outline-none text-xs font-medium focus:border-blue-500 focus:bg-white" />
                                                </div>
                                            </div>
                                            <div className="space-y-2 text-left">
                                                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Travelers</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={travelers}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setTravelers(val === '' ? '' : Number(val));
                                                    }}
                                                    placeholder="Travelers"
                                                    className="w-full p-4 bg-neutral-100 dark:bg-neutral-800 rounded-xl outline-none border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-800 transition-all font-medium"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <button onClick={handleGenerate} className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98]">
                                    Generate My Itinerary
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        );
    }

    return (
        <div className="min-h-screen lg:h-screen flex flex-col bg-[#F4F7FB] dark:bg-[#0a0a0a] text-zinc-800 dark:text-zinc-100 font-sans lg:overflow-hidden">
            <PlannerHeader
                destination={destination}
                setDestination={setDestination}
                inputType={inputType}
                setInputType={setInputType}
                duration={duration}
                setDuration={setDuration}
                dateRange={dateRange}
                setDateRange={setDateRange}
                travelers={travelers}
                setTravelers={setTravelers}
                onRegenerate={handleGenerate}
                isGenerating={isGenerating}
            />

            <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-[380px_1fr_400px] gap-6 overflow-y-auto lg:overflow-hidden h-full">
                <div className="h-[600px] lg:h-full flex flex-col min-h-0">
                    <ItinerarySection
                        itinerary={itinerary}
                        activeDay={activeDay}
                        setActiveDay={setActiveDay}
                        getDayLabel={getDayLabel}
                        handleReorder={handleReorder}
                        handleRemovePlace={handleRemovePlace}
                        handleAddPlace={handleAddPlace}
                        newPlace={newPlace}
                        setNewPlace={setNewPlace}
                        showSuggestions={showSuggestions}
                        setShowSuggestions={setShowSuggestions}
                        onPlaceSelect={setSelectedPlaceId}
                    />
                </div>

                <div className="h-[400px] lg:h-full bg-zinc-200 dark:bg-zinc-800 rounded-2xl overflow-hidden shadow-inner relative group">
                    <MapComponent
                        destination={destination || "India"}
                        places={itinerary.find(d => d.day === activeDay)?.places || []}
                        className="grayscale-[20%] contrast-[1.1] brightness-[0.95] dark:invert dark:hue-rotate-180 dark:brightness-[0.7]"
                        selectedPlaceId={selectedPlaceId}
                    />
                    <div className="absolute top-4 left-4 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md px-4 py-2 rounded-xl shadow-lg border border-zinc-100 dark:border-zinc-800 pointer-events-none">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                            <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300">Live Map View</span>
                        </div>
                    </div>
                </div>


                <div className="flex flex-col gap-6 lg:overflow-y-auto pr-0 lg:pr-2 scrollbar-thin">
                    <HotelCard
                        hotels={[...MOCK_HOTELS, ...foundHotels.filter(fh => !MOCK_HOTELS.find(mh => mh.id === fh.id))]}
                        selectedHotel={selectedHotel}
                        setSelectedHotel={setSelectedHotel}
                        setShowHotelModal={setShowHotelModal}
                        travelers={Number(travelers) || 1}
                    />
                    <BudgetTracker
                        budget={budget}
                        setBudget={setBudget}
                        isEditingBudget={isEditingBudget}
                        setIsEditingBudget={setIsEditingBudget}
                        breakdown={breakdown}
                    />
                </div>
            </main>

            <HotelSearchModal
                showHotelModal={showHotelModal}
                setShowHotelModal={setShowHotelModal}
                isSearchingHotels={isSearchingHotels}
                setIsSearchingHotels={setIsSearchingHotels}
                minBudget={minBudget}
                setMinBudget={setMinBudget}
                maxBudget={maxBudget}
                setMaxBudget={setMaxBudget}
                roomType={roomType}
                setRoomType={setRoomType}
                destination={destination}
                setFoundHotels={setFoundHotels}
                foundHotels={foundHotels}
                setSelectedHotel={setSelectedHotel}
                travelers={Number(travelers) || 1}
            />

            {/* Loading Overlay during Regeneration */}
            {isGenerating && isGenerated && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-neutral-900 p-8 rounded-3xl shadow-2xl text-center max-w-md mx-4 border border-zinc-200 dark:border-zinc-800">
                        <div className="relative w-20 h-20 mx-auto mb-6">
                            <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping" />
                            <div className="relative w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-lg">
                                <Sparkles className="w-8 h-8 animate-pulse" />
                            </div>
                        </div>
                        <h3 className="text-xl font-black mb-2 dark:text-white">Regenerating...</h3>
                        <p className="text-zinc-500 text-sm font-medium">Creating your new itinerary for {destination}</p>
                        <div className="mt-6 flex items-center justify-center gap-2 text-blue-600 text-xs font-bold">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Processing with Gemini Pro</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
