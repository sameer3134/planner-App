"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { AlertModal } from "./planner/AlertModal";
import { motion } from "framer-motion";
import { Navigation } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";

// Components
import { PlannerHeader } from "./planner/PlannerHeader";
import { ItinerarySection } from "./planner/ItinerarySection";
import { HotelCard } from "./planner/HotelCard";
import { BudgetTracker } from "./planner/BudgetTracker";
import { HotelSearchModal } from "./planner/HotelSearchModal";
import { MapComponent } from "./planner/MapComponent";
import { PlaceSearch } from "./planner/PlaceSearch";

// Types & Data & Utils
import { DayItinerary, HotelOption, Place } from "./planner/types";
import { MOCK_BANGALORE_ITINERARY, MOCK_HOTELS, MOCK_FOUND_HOTELS } from "./planner/mockData";
import { cn, recalculateDayTimes } from "./planner/utils";
import { generateItineraryAction } from "@/app/actions/generateItinerary";
import { Loader2, Sparkles } from "lucide-react";

interface PlannerProps {
    initialData?: any;
}

export default function Planner({ initialData }: PlannerProps) {
    const { user, loading } = useAuth();

    const [destination, setDestination] = useState(initialData?.destination || "");
    const [duration, setDuration] = useState<number | string>(initialData?.duration || 2);
    const [inputType, setInputType] = useState<'days' | 'dates'>(initialData?.inputType || 'days');
    const [dateRange, setDateRange] = useState(initialData?.dateRange || { start: '', end: '' });
    const [travelers, setTravelers] = useState<number | string>(initialData?.travelers || 1);

    const [isGenerated, setIsGenerated] = useState(!!initialData);
    const [itinerary, setItinerary] = useState<DayItinerary[]>(initialData?.itinerary || []);
    const [activeDay, setActiveDay] = useState(1);
    const [currencyCode, setCurrencyCode] = useState<string>(initialData?.currencyCode || 'USD');

    const [selectedHotel, setSelectedHotel] = useState<HotelOption | null>(initialData?.selectedHotel || MOCK_HOTELS[0] || MOCK_FOUND_HOTELS[0] || null);
    const [budget, setBudget] = useState(initialData?.budget || 15000);
    const [totalCost, setTotalCost] = useState(initialData?.totalCost || 0);
    const [isEditingBudget, setIsEditingBudget] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    const [breakdown, setBreakdown] = useState(initialData?.breakdown || { hotel: 0, food: 0, transport: 0, visit: 0 });

    const [newPlace, setNewPlace] = useState<{ name: string; cost: number; type: 'visit' | 'food' | 'transport'; lat?: number; lng?: number }>({ name: '', cost: 0, type: 'visit' });
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showHotelModal, setShowHotelModal] = useState(false);

    const [minBudget, setMinBudget] = useState(10);
    const [maxBudget, setMaxBudget] = useState(15000);
    const [roomType, setRoomType] = useState('Deluxe');
    const [isSearchingHotels, setIsSearchingHotels] = useState(false);
    // If we have initial data, use its hotels if available, or fallback
    const [foundHotels, setFoundHotels] = useState<HotelOption[]>(initialData?.foundHotels || MOCK_FOUND_HOTELS);

    const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const [alertData, setAlertData] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        type: 'success' | 'error';
        actionLabel?: string;
        onAction?: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        type: 'success'
    });

    const router = useRouter();

    const handleSavePlan = async () => {
        if (!user) {
            setAlertData({
                isOpen: true,
                title: "Sign In Required",
                message: "Please sign in to save your plan and access it from any device.",
                type: 'error',
                actionLabel: "Sign In",
                onAction: () => router.push('/auth/login')
            });
            return;
        }
        if (itinerary.length === 0) {
            setAlertData({
                isOpen: true,
                title: "Empty Itinerary",
                message: "There is nothing to save yet. Please generate a plan first.",
                type: 'error'
            });
            return;
        }

        setIsSaving(true);
        try {
            // Helper to sanitize data (remove undefined values which Firestore hates)
            const sanitize = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

            // 15s Timeout for network operations
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Network timeout: Unable to reach database. Please check your internet connection.")), 15000)
            );

            // Check for existing plan for this destination by this user
            const q = query(
                collection(db, "plans"),
                where("userId", "==", user.uid),
                where("destination", "==", destination)
            );

            const querySnapshot = await Promise.race([
                getDocs(q),
                timeoutPromise
            ]) as any;

            if (!querySnapshot.empty) {
                // Ensure loading is false BEFORE alert
                setIsSaving(false);
                setAlertData({
                    isOpen: true,
                    title: "Duplicate Plan",
                    message: `You already have a saved plan for ${destination}. Please delete it from your dashboard before saving a new version.`,
                    type: 'error',
                    actionLabel: "Go to Dashboard",
                    onAction: () => router.push('/dashboard')
                });
                return;
            }

            const displayDate = (inputType === 'dates' && dateRange.start)
                ? `${new Date(dateRange.start).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${new Date(dateRange.end).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
                : `${new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}`;

            const rawPlanData = {
                userId: user.uid,
                destination,
                duration: Number(duration),
                inputType, // Save input mode
                dateRange: dateRange || { start: '', end: '' }, // Ensure no undefined keys
                date: displayDate, // Saved for dashboard display
                budget,
                totalCost,
                travelers: Number(travelers),
                itinerary,
                selectedHotel: selectedHotel || null, // Ensure null not undefined
                foundHotels: foundHotels || [],
                breakdown, // Save calculated breakdown
                currencyCode, // Save AI-detected currency
                createdAt: new Date().toISOString(),
                status: 'Draft',
                title: `Trip to ${destination}`,
                image: (selectedHotel?.image) || foundHotels?.[0]?.image || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200"
            };

            // Remove any nested undefined values
            const planData = sanitize(rawPlanData);

            await Promise.race([
                addDoc(collection(db, "plans"), planData),
                timeoutPromise
            ]);

            setAlertData({
                isOpen: true,
                title: "Plan Saved!",
                message: "Your specific itinerary has been securely saved to your dashboard.",
                type: 'success',
                actionLabel: "View Dashboard",
                onAction: () => router.push('/dashboard')
            });
        } catch (error: any) {
            console.error("Error saving plan:", error);
            setAlertData({
                isOpen: true,
                title: "Save Failed",
                message: error.message || "We couldn't save your plan at this moment. Please try again.",
                type: 'error'
            });
        } finally {
            setIsSaving(false);
        }
    };

    useEffect(() => {
        const durVal = Number(duration) || 0;
        const travVal = Number(travelers) || 1;
        console.log("Budget recalculation triggered", { selectedHotel: selectedHotel?.name, duration: durVal, travelers: travVal });
        let b = { hotel: 0, food: 0, transport: 0, visit: 0 };
        itinerary.forEach(day => {
            day.places.forEach(p => {
                const cost = p.cost * travVal;
                if (p.type === 'food') b.food += cost;
                else if (p.type === 'transport') b.transport += cost;
                else if (p.type === 'hotel') b.hotel += cost;
                else b.visit += cost;
            });
        });

        const selectedHotelCost = selectedHotel ? selectedHotel.pricePerNight * durVal : 0;

        console.log("Hotel cost calculation:", { hotelName: selectedHotel?.name, pricePerNight: selectedHotel?.pricePerNight, duration: durVal, totalHotelCost: selectedHotelCost });
        b.hotel += selectedHotelCost;
        setBreakdown(b);
        const total = b.hotel + b.food + b.transport + b.visit;
        setTotalCost(total);
        setBudget(total);
        console.log("Final budget:", total, "Breakdown:", b);
    }, [itinerary, selectedHotel, duration, travelers]);

    useEffect(() => {
        const durVal = Number(duration) || 0;
        if (!isGenerated || durVal === 0) return;

        if (durVal > itinerary.length) {
            const newDays: DayItinerary[] = [];
            for (let i = itinerary.length + 1; i <= durVal; i++) {
                newDays.push({ day: i, places: [] });
            }
            setItinerary([...itinerary, ...newDays]);
        }
        else if (durVal < itinerary.length && durVal > 0) {
            setItinerary(itinerary.slice(0, durVal));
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

                // Store the AI-detected currency code
                if (data.currency) {
                    setCurrencyCode(data.currency);
                }

                if (data.hotels && data.hotels.length > 0) {
                    setFoundHotels(data.hotels);
                    setSelectedHotel(data.hotels[0]);
                }

                setIsGenerated(true);
                setActiveDay(1);
            }
        } catch (error: any) {
            console.error("Failed to generate:", error);
            setAlertData({
                isOpen: true,
                title: "Generation Failed",
                message: `Travel Intelligence Error: ${error.message || "Unknown error"}. Tip: Visit /debug to troubleshoot your API connection.`,
                type: 'error'
            });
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
                    description: 'Custom added place',
                    lat: newPlace.lat,
                    lng: newPlace.lng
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
                <div className="absolute top-8 right-8 z-10">
                    {!loading && (
                        user ? (
                            <Link href="/dashboard">
                                <button className="text-sm font-bold text-zinc-600 dark:text-zinc-400 hover:text-blue-600 transition-colors bg-white dark:bg-neutral-900 px-6 py-2.5 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
                                    <Navigation className="w-4 h-4" /> Dashboard
                                </button>
                            </Link>
                        ) : (
                            <Link href="/auth/login">
                                <button className="text-sm font-bold text-zinc-600 dark:text-zinc-400 hover:text-blue-600 transition-colors bg-white dark:bg-neutral-900 px-6 py-2.5 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
                                    Sign In
                                </button>
                            </Link>
                        )
                    )}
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
                                    <PlaceSearch
                                        value={destination}
                                        onChange={setDestination}
                                        placeholder="e.g. Paris, Tokyo, Bangalore"
                                        className="w-full p-4 bg-neutral-100 dark:bg-neutral-800 rounded-xl outline-none border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-800 transition-all font-medium"
                                        types={['(regions)']}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && destination) {
                                                e.preventDefault();
                                                handleGenerate();
                                            }
                                        }}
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

                <AlertModal
                    isOpen={alertData.isOpen}
                    onClose={() => setAlertData(prev => ({ ...prev, isOpen: false }))}
                    title={alertData.title}
                    message={alertData.message}
                    type={alertData.type}
                    actionLabel={alertData.actionLabel}
                    onAction={alertData.onAction}
                />
            </div>
        );
    }

    const handleLocationResolved = (id: string, lat: number, lng: number) => {
        // 1. Update Selected Hotel if it matches (or if it's one of the hotel markers)
        if (selectedHotel && (id === selectedHotel.id || id.startsWith('hotel-'))) {
            // Only update if coords are actually different/new to avoid loops
            if (!selectedHotel.lat || !selectedHotel.lng || Math.abs(selectedHotel.lat - lat) > 0.0001) {
                console.log("Updating hotel coordinates from map", { lat, lng });
                setSelectedHotel(prev => prev ? ({ ...prev, lat, lng }) : null);

                // Also persist to foundHotels so it persists after deselection
                setFoundHotels(prev => prev.map(h =>
                    (h.id === selectedHotel.id) ? { ...h, lat, lng } : h
                ));
            }
        }

        // 2. Also check foundHotels directly by ID
        setFoundHotels(prev => prev.map(h => {
            if (h.id === id && (!h.lat || !h.lng)) {
                return { ...h, lat, lng };
            }
            return h;
        }));
    };

    return (
        <div className="min-h-screen lg:h-screen flex flex-col bg-[#F4F7FB] dark:bg-[#0a0a0a] text-zinc-800 dark:text-zinc-100 font-sans lg:overflow-hidden">
            {/* ... Header ... */}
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
                onSave={handleSavePlan}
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
                        selectedHotel={selectedHotel}
                        destination={destination}
                        currencyCode={currencyCode}
                    />
                </div>

                <div className="h-[400px] lg:h-full bg-zinc-200 dark:bg-zinc-800 rounded-2xl overflow-hidden shadow-inner relative group">
                    <MapComponent
                        destination={destination || "India"}
                        onLocationResolved={handleLocationResolved}
                        currencyCode={currencyCode}
                        places={((): Place[] => {
                            const dailyPlaces = itinerary.find(d => d.day === activeDay)?.places || [];

                            if (!selectedHotel) return dailyPlaces;

                            // 1. Try to get hotel from state (foundHotels) or use selectedHotel directly
                            const currentHotel = foundHotels.find(h => h.id === selectedHotel.id) || selectedHotel;

                            // 2. Resolve Coordinates: Check current object -> Check Mock Data (Fallback for stale data)
                            let hLat = (currentHotel as any).lat || currentHotel.lat;
                            let hLng = (currentHotel as any).lng || currentHotel.lng;

                            if (!hLat || !hLng) {
                                // Fallback: Look up in MOCK_FOUND_HOTELS by ID or Name to find coords
                                const mockMatch = MOCK_FOUND_HOTELS.find(h => h.id === currentHotel.id || h.name === currentHotel.name);
                                if (mockMatch) {
                                    hLat = (mockMatch as any).lat;
                                    hLng = (mockMatch as any).lng;
                                }
                            }

                            // 3. If still no coordinates, we can't show it on map UNLESS we have address (MapComponent will geocode)
                            if ((!hLat || !hLng) && !currentHotel.address) return dailyPlaces;

                            const hotelAsPlace: Place = {
                                id: currentHotel.id || 'hotel-main',
                                name: currentHotel.name,
                                type: 'hotel',
                                time: 'Start',
                                cost: 0,
                                description: 'Your Hotel',
                                address: currentHotel.address,
                                lat: hLat,
                                lng: hLng
                            };

                            // Start and End at Hotel
                            return [
                                { ...hotelAsPlace, id: 'hotel-start', time: '8:00 AM', description: 'Start your day' },
                                ...dailyPlaces,
                                { ...hotelAsPlace, id: 'hotel-end', time: '8:00 PM', description: 'Return to hotel' }
                            ];
                        })()}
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
                        destination={destination}
                        currencyCode={currencyCode}
                    />
                    <BudgetTracker
                        budget={budget}
                        setBudget={setBudget}
                        isEditingBudget={isEditingBudget}
                        setIsEditingBudget={setIsEditingBudget}
                        breakdown={breakdown}
                        destination={destination}
                        currencyCode={currencyCode}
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
                currencyCode={currencyCode}
            />

            <AlertModal
                isOpen={alertData.isOpen}
                onClose={() => setAlertData(prev => ({ ...prev, isOpen: false }))}
                title={alertData.title}
                message={alertData.message}
                type={alertData.type}
                actionLabel={alertData.actionLabel}
                onAction={alertData.onAction}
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

            {/* Saving Loading Overlay */}
            {isSaving && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-neutral-900 p-8 rounded-3xl shadow-2xl text-center max-w-sm mx-4 border border-zinc-200 dark:border-zinc-800">
                        <div className="relative w-16 h-16 mx-auto mb-6">
                            <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping" />
                            <div className="relative w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                                <Loader2 className="w-8 h-8 animate-spin" />
                            </div>
                        </div>
                        <h3 className="text-xl font-black mb-2 dark:text-white">Saving Plan...</h3>
                        <p className="text-zinc-500 text-sm font-medium">Securing your journey to the cloud</p>
                    </div>
                </div>
            )}
        </div>
    );
}
