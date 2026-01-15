import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { Navigation, Search, Calendar, ArrowRight, Wallet, RefreshCw, Users, LogOut, User } from 'lucide-react';
import { PlaceSearch } from './PlaceSearch';

interface PlannerHeaderProps {
    destination: string;
    setDestination: (val: string) => void;
    inputType: 'days' | 'dates';
    setInputType: (val: 'days' | 'dates') => void;
    duration: number | string;
    setDuration: (val: number | string) => void;
    dateRange: { start: string; end: string };
    setDateRange: (val: any) => void;
    travelers: number | string;
    setTravelers: (val: number | string) => void;
    onRegenerate?: () => void;
    isGenerating?: boolean;
    onSave?: () => void;
}

export const PlannerHeader: React.FC<PlannerHeaderProps> = ({
    destination,
    setDestination,
    inputType,
    setInputType,
    duration,
    setDuration,
    dateRange,
    setDateRange,
    travelers,
    setTravelers,
    onRegenerate,
    isGenerating,
    onSave
}) => {
    const { user, logout } = useAuth();

    return (
        <header className="min-h-[80px] py-4 bg-white dark:bg-neutral-900 border-b border-zinc-200 dark:border-zinc-800 flex flex-col lg:flex-row items-center justify-between px-4 lg:px-8 flex-shrink-0 z-10 shadow-sm gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-4 lg:gap-6 w-full lg:w-auto">
                {/* ... existing input fields ... */}
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20 shrink-0 hidden sm:flex">
                    <Navigation className="w-5 h-5" />
                </div>

                <div className="flex flex-col gap-1 w-full sm:w-auto">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Destination</label>
                    <div className="flex items-center gap-2">
                        <div
                            className="group relative flex-1"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && onRegenerate && destination) {
                                    e.preventDefault();
                                    onRegenerate();
                                }
                            }}
                        >
                            <PlaceSearch
                                value={destination}
                                onChange={setDestination}
                                placeholder="Where to? (e.g. Paris)"
                                className="text-lg lg:text-xl font-bold bg-transparent outline-none placeholder-zinc-300 w-full sm:w-[200px] lg:w-[300px] border-b border-dashed border-zinc-300 hover:border-zinc-400 focus:border-blue-500 transition-colors pb-0.5"
                                types={['(regions)']}
                                onPlaceSelect={(place) => {
                                    // When user selects from dropdown, trigger regeneration
                                    if (onRegenerate && destination) {
                                        setTimeout(() => onRegenerate(), 100);
                                    }
                                }}
                            />
                            <Search className="w-4 h-4 text-zinc-400 absolute right-0 top-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                        </div>
                        {onRegenerate && (
                            <button
                                onClick={onRegenerate}
                                disabled={isGenerating}
                                className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                title={isGenerating ? "Generating..." : "Regenerate itinerary"}
                            >
                                <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                            </button>
                        )}
                    </div>
                </div>

                <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-700 mx-2 hidden lg:block" />

                <div className="flex flex-col gap-1 w-full sm:w-auto">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Travelers</label>
                    <div className="flex items-center gap-2 relative bg-zinc-50 dark:bg-zinc-800 rounded-lg px-2 py-1 shadow-sm border border-zinc-200 dark:border-zinc-700">
                        <Users className="w-4 h-4 text-zinc-400" />
                        <input
                            type="number"
                            min="1"
                            value={travelers}
                            onChange={(e) => {
                                const val = e.target.value;
                                setTravelers(val === '' ? '' : Number(val));
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && onRegenerate) {
                                    e.preventDefault();
                                    onRegenerate();
                                }
                            }}
                            className="w-12 bg-transparent text-sm font-bold outline-none text-center"
                        />
                        <span className="text-sm font-medium text-zinc-500 pr-1">Ppl</span>
                    </div>
                </div>

                <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-700 mx-2 hidden lg:block" />

                <div className="flex flex-col gap-1 w-full sm:w-auto">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Duration</label>
                    <div className="flex items-center gap-2">
                        {inputType === 'days' ? (
                            <div className="flex items-center gap-3 w-full sm:w-auto">
                                <div className="flex items-center gap-2 relative bg-zinc-50 dark:bg-zinc-800 rounded-lg px-2 py-1 shadow-sm border border-zinc-200 dark:border-zinc-700">
                                    <Calendar className="w-4 h-4 text-zinc-400" />
                                    <input
                                        type="number"
                                        min="1"
                                        value={duration}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setDuration(val === '' ? '' : Number(val));
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && onRegenerate) {
                                                e.preventDefault();
                                                onRegenerate();
                                            }
                                        }}
                                        onBlur={(e) => {
                                            const val = Number(e.target.value);
                                            if (!e.target.value || val < 1) {
                                                setDuration(1);
                                            }
                                        }}
                                        className="w-10 bg-transparent text-sm font-bold outline-none text-center"
                                    />
                                    <span className="text-sm font-medium text-zinc-500 pr-1">Days</span>
                                </div>

                                <button
                                    onClick={() => {
                                        const today = new Date();
                                        const end = new Date();
                                        end.setDate(today.getDate() + (Number(duration) || 1));
                                        setDateRange({
                                            start: today.toISOString().split('T')[0],
                                            end: end.toISOString().split('T')[0]
                                        });
                                        setInputType('dates');
                                    }}
                                    className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-md hover:bg-blue-100 transition-colors"
                                >
                                    Use Dates
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                                <div className="flex items-center gap-2 relative bg-zinc-50 dark:bg-zinc-800 px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 shadow-sm transition-colors focus-within:border-blue-500 shrink-0">
                                    <Calendar className="w-4 h-4 text-zinc-400" />
                                    <input
                                        type="date"
                                        value={dateRange.start}
                                        onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                                        className="bg-transparent text-xs font-bold outline-none w-24 cursor-pointer text-zinc-700 dark:text-zinc-200"
                                    />
                                    <ArrowRight className="w-3 h-3 text-zinc-400" />
                                    <input
                                        type="date"
                                        value={dateRange.end}
                                        onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                                        className="bg-transparent text-xs font-bold outline-none w-24 cursor-pointer text-zinc-700 dark:text-zinc-200"
                                    />
                                </div>
                                <button
                                    onClick={() => setInputType('days')}
                                    className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-md hover:bg-blue-100 transition-colors shrink-0"
                                >
                                    Use Duration
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {onRegenerate && (
                    <>
                        <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-700 mx-2 hidden lg:block" />

                        <button
                            onClick={onRegenerate}
                            disabled={isGenerating}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs lg:text-sm font-bold transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
                            title="Regenerate itinerary with new settings"
                        >
                            <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                            {isGenerating ? 'Updating...' : 'Update Plan'}
                        </button>
                    </>
                )}
            </div>

            <div className="flex items-center gap-3 w-full lg:w-auto justify-end">
                {/* <button className="px-4 py-2 text-xs lg:text-sm font-semibold text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-lg transition-colors">Export PDF</button> */}

                {user ? (
                    <div className="flex items-center gap-2">
                        <Link href="/dashboard">
                            <button className="px-4 py-2 text-xs lg:text-sm font-semibold text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-lg transition-colors flex items-center gap-2">
                                <Navigation className="w-4 h-4" /> Dashboard
                            </button>
                        </Link>
                        <button
                            onClick={onSave}
                            className="px-5 py-2 bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black rounded-lg text-xs lg:text-sm font-bold transition-all shadow-md hover:shadow-lg flex items-center gap-2"
                        >
                            <Wallet className="w-4 h-4 shrink-0" /> Save Plan
                        </button>
                        <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-800 ml-2">
                            <button
                                onClick={() => logout()}
                                className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                title="Sign Out"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ) : (
                    <Link href="/auth/login">
                        <button className="px-5 py-2 bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black rounded-lg text-xs lg:text-sm font-bold transition-all shadow-md hover:shadow-lg flex items-center gap-2">
                            <User className="w-4 h-4 shrink-0" /> Sign In Required to save plan
                        </button>
                    </Link>
                )}
            </div>
        </header>
    );
};
