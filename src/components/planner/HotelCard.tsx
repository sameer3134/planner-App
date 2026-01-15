import React from 'react';
import { Hotel, ChevronRight, ArrowRight } from 'lucide-react';
import { HotelOption } from './types';
import { detectCurrency, formatCurrency } from '@/lib/currency';

interface HotelCardProps {
    hotels: HotelOption[];
    selectedHotel: HotelOption | null;
    setSelectedHotel: (hotel: HotelOption) => void;
    setShowHotelModal: (val: boolean) => void;
    travelers: number;
    destination: string;
    currencyCode?: string;
}

export const HotelCard: React.FC<HotelCardProps> = ({
    hotels,
    selectedHotel,
    setSelectedHotel,
    setShowHotelModal,
    travelers,
    destination,
    currencyCode
}) => {
    const currencyInfo = detectCurrency(destination, currencyCode);

    return (
        <section className="bg-white dark:bg-neutral-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <h3 className="font-bold flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                    <Hotel className="w-5 h-5 text-blue-500" /> Accommodation
                </h3>
            </div>
            <div className="relative">
                <select
                    onChange={(e) => {
                        const h = hotels.find(h => h.id === e.target.value);
                        if (h) {
                            setSelectedHotel(h);
                        }
                    }}
                    value={selectedHotel?.id || hotels[0]?.id || ''}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl appearance-none outline-none font-medium cursor-pointer hover:border-blue-500 transition-colors"
                >
                    {hotels.map(h => <option key={h.id} value={h.id}>{h.name} - {formatCurrency(h.pricePerNight, currencyInfo)}/night</option>)}
                </select>
                <ChevronRight className="absolute right-3 top-3.5 w-5 h-5 text-zinc-400 rotate-90 pointer-events-none" />
            </div>

            {selectedHotel && (
                <>
                    <div className="relative h-32 rounded-xl overflow-hidden group">
                        <img
                            key={selectedHotel.id}
                            src={selectedHotel.image && selectedHotel.image.startsWith('http') ? selectedHotel.image : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000'}
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                if (target.src !== 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000') {
                                    target.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000';
                                }
                            }}
                            className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-700"
                            alt={selectedHotel.name}
                        />
                        <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md backdrop-blur-md">
                            {selectedHotel.rating} Stars
                        </div>
                        <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md backdrop-blur-md font-bold">
                            {formatCurrency(selectedHotel.pricePerNight, currencyInfo)} <span className="font-normal text-[10px]">/night ({travelers > 1 ? `${travelers}ppl` : '1ppl'})</span>
                        </div>
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                        <span className="font-medium mr-2">{selectedHotel.address}</span>
                        {selectedHotel.roomConfiguration && (
                            <span className="font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded text-[10px]">{selectedHotel.roomConfiguration}</span>
                        )}
                    </div>
                </>
            )}
            <button
                onClick={() => setShowHotelModal(true)}
                className="text-xs text-blue-500 hover:text-blue-600 font-medium text-center mt-2 group flex items-center justify-center gap-1 transition-colors"
            >
                Not satisfied? Find a better match
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </button>
        </section>
    );
};
