import React from 'react';
import { MapPin, GripVertical, DollarSign, Trash2, Search, Plus } from 'lucide-react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { DayItinerary, Place } from './types';
import { cn } from './utils';
import { MOCK_SEARCH_SUGGESTIONS } from './mockData';

interface ItinerarySectionProps {
    itinerary: DayItinerary[];
    activeDay: number;
    setActiveDay: (day: number) => void;
    getDayLabel: (day: number) => string;
    handleReorder: (places: any[]) => void;
    handleRemovePlace: (id: string) => void;
    handleAddPlace: () => void;
    newPlace: { name: string; cost: number; type: 'visit' | 'food' | 'transport' };
    setNewPlace: (val: any) => void;
    showSuggestions: boolean;
    setShowSuggestions: (val: boolean) => void;
    onPlaceSelect: (id: string | null) => void;
}

export const ItinerarySection: React.FC<ItinerarySectionProps> = ({
    itinerary,
    activeDay,
    setActiveDay,
    getDayLabel,
    handleReorder,
    handleRemovePlace,
    handleAddPlace,
    newPlace,
    setNewPlace,
    showSuggestions,
    setShowSuggestions,
    onPlaceSelect
}) => {
    const activePlaces = itinerary.find(d => d.day === activeDay)?.places || [];

    return (
        <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden h-full ring-1 ring-zinc-950/5 min-h-[500px]">
            <div className="p-4 lg:p-5 border-b border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 z-10">
                <div className="flex items-center justify-between mb-3 lg:mb-4">
                    <h2 className="font-bold text-base lg:text-lg flex items-center gap-2 text-zinc-800 dark:text-zinc-100">
                        <MapPin className="w-5 h-5 text-rose-500" />
                        Itinerary
                    </h2>
                </div>
                {/* Day Scroller */}
                <div className="flex gap-2  pb-2 scrollbar-none -mx-1 px-1">
                    {itinerary.map(day => (
                        <button
                            key={day.day}
                            onClick={() => setActiveDay(day.day)}
                            className={cn(
                                "px-3 lg:px-4 py-1.5 lg:py-2 rounded-lg lg:rounded-xl text-xs lg:text-sm font-bold whitespace-nowrap transition-all border shrink-0 cursor-pointer",
                                activeDay === day.day
                                    ? "bg-zinc-900 text-white border-zinc-900 shadow-sm scale-105"
                                    : "bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300"
                            )}
                        >
                            {getDayLabel(day.day)}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 bg-zinc-50/50 dark:bg-zinc-900/50 scrollbar-thin">
                <Reorder.Group axis="y" values={activePlaces} onReorder={handleReorder} className="space-y-3" layoutScroll>
                    {activePlaces.map((place) => (
                        <Reorder.Item
                            key={place.id}
                            value={place}
                            onClick={() => onPlaceSelect(place.id)}
                            layout
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            whileDrag={{ scale: 1.05, boxShadow: "0 8px 20px rgba(0,0,0,0.12)", zIndex: 100 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                            className="bg-white dark:bg-zinc-800 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-sm cursor-pointer active:cursor-grabbing group relative hover:border-blue-400 dark:hover:border-blue-500/50 transition-colors"
                        >jk
                            <div className="flex items-start gap-4">
                                <div className="mt-2 text-zinc-300 group-hover:text-zinc-600 transition-colors cursor-grab active:cursor-grabbing">
                                    <GripVertical className="w-5 h-5" />
                                </div>
                                <div className={cn(
                                    "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-lg shadow-sm border border-zinc-100 select-none",
                                    place.type === 'food' ? "bg-orange-50 text-orange-500" :
                                        place.type === 'transport' ? "bg-indigo-50 text-indigo-500" :
                                            "bg-rose-50 text-rose-500"
                                )}>
                                    {place.type === 'food' ? "🍔" : place.type === 'transport' ? "🚕" : "📍"}
                                </div>
                                <div className="flex-1 min-w-0 pt-0.5 select-none">
                                    <h4 className="font-bold text-zinc-900 dark:text-zinc-100 truncate text-[15px]">{place.name}</h4>
                                    <p className="text-xs text-zinc-500 font-medium mt-1 line-clamp-2 leading-relaxed">{place.description}</p>
                                    <div className="flex items-center gap-3 mt-3 text-xs font-semibold text-zinc-400">
                                        <span className="flex items-center gap-1 bg-zinc-100 px-2 py-1 rounded-md text-zinc-500">
                                            <div className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                                            {place.time === 'custom' ? 'Flexible' : place.time}
                                        </span>
                                        {place.cost > 0 && (
                                            <span className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-md">
                                                {/* <DollarSign className="w-3 h-3" /> */}
                                                ₹{place.cost}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <button
                                    onClick={(e) => { e.stopPropagation(); handleRemovePlace(place.id); }}
                                    className="p-2 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all lg:opacity-0 lg:group-hover:opacity-100 absolute top-2 right-2"
                                    title="Remove"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </Reorder.Item>
                    ))}
                </Reorder.Group>
                {activePlaces.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-zinc-400 py-12 gap-2">
                        <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center">
                            <MapPin className="w-6 h-6 text-zinc-300" />
                        </div>
                        <p className="text-sm font-medium">No places added yet.</p>
                    </div>
                )}
            </div>

            {/* Add Place Footer */}
            <div className="p-4 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 relative z-20 shadow-[0_-5px_20px_rgba(0,0,0,0.02)] shrink-0">
                <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
                        <Search className="w-4 h-4" />
                    </div>
                    <input
                        className="w-full pl-10 pr-12 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-sm font-medium outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-all placeholder:text-zinc-400"
                        placeholder="Search for places to add..."
                        value={newPlace.name}
                        onChange={e => {
                            setNewPlace({ ...newPlace, name: e.target.value });
                            setShowSuggestions(true);
                        }}
                        onFocus={() => setShowSuggestions(true)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddPlace();
                            }
                        }}
                    />
                    <button
                        onClick={handleAddPlace}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-lg hover:bg-blue-700 hover:scale-105 transition-all shadow-sm"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>

                {/* Suggestions Dropdown */}
                <AnimatePresence>
                    {showSuggestions && newPlace.name && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute bottom-full left-4 right-4 bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 mb-2 overflow-hidden max-h-72 overflow-y-auto z-50 p-2"
                        >
                            <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">Suggestions</div>
                            {MOCK_SEARCH_SUGGESTIONS
                                .filter(s => s.name.toLowerCase().includes(newPlace.name.toLowerCase()))
                                .map((suggestion) => (
                                    <div
                                        key={suggestion.name}
                                        onClick={() => {
                                            setNewPlace({ name: suggestion.name, cost: suggestion.estimatedCost, type: suggestion.type as any });
                                            setShowSuggestions(false);
                                        }}
                                        className="p-3 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer flex justify-between items-center group transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-sm">
                                                {suggestion.type === 'food' ? "🍔" : suggestion.type === 'transport' ? "🚕" : "📍"}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-zinc-700 dark:text-zinc-200 group-hover:text-blue-600">{suggestion.name}</div>
                                                <div className="text-[10px] text-zinc-400 uppercase tracking-tight">{suggestion.type}</div>
                                            </div>
                                        </div>
                                        <div className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-md">
                                            + ₹{suggestion.estimatedCost}
                                        </div>
                                    </div>
                                ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
};
