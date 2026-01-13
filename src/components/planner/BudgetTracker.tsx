import React from 'react';
import { Wallet } from 'lucide-react';

interface BudgetTrackerProps {
    budget: number;
    setBudget: (val: number) => void;
    isEditingBudget: boolean;
    setIsEditingBudget: (val: boolean) => void;
    breakdown: {
        hotel: number;
        food: number;
        transport: number;
        visit: number;
    };
}

export const BudgetTracker: React.FC<BudgetTrackerProps> = ({
    budget,
    setBudget,
    isEditingBudget,
    setIsEditingBudget,
    breakdown
}) => {
    return (
        <section className="flex-1 bg-white dark:bg-neutral-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 flex flex-col">
            <h3 className="font-bold flex items-center gap-2 text-zinc-700 dark:text-zinc-200 mb-6">
                <Wallet className="w-5 h-5 text-green-500" /> Budget Tracker
            </h3>

            <div className="text-center mb-8 relative group">
                {isEditingBudget ? (
                    <div className="flex items-center justify-center gap-2">
                        <span className="text-2xl font-bold text-zinc-400">₹</span>
                        <input
                            type="number"
                            autoFocus
                            value={budget}
                            onChange={(e) => setBudget(Number(e.target.value))}
                            onBlur={() => setIsEditingBudget(false)}
                            onKeyDown={(e) => e.key === 'Enter' && setIsEditingBudget(false)}
                            className="w-32 text-4xl font-bold text-zinc-900 dark:text-zinc-100 bg-transparent border-b-2 border-blue-500 outline-none text-center"
                        />
                    </div>
                ) : (
                    <div
                        onClick={() => setIsEditingBudget(true)}
                        className="text-4xl font-bold text-zinc-900 dark:text-zinc-100 cursor-pointer hover:opacity-80 flex items-center justify-center gap-2"
                        title="Click to edit budget"
                    >
                        ₹{budget.toLocaleString()}
                        <span className="opacity-0 group-hover:opacity-100 text-xs text-blue-500 font-medium transition-opacity ml-2">Edit</span>
                    </div>
                )}
                <div className="text-xs uppercase tracking-widest text-zinc-400 mt-1">Total Estimated Budget</div>
            </div>

            <div className="space-y-4 flex-1">
                {/* Hotel */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-zinc-500">
                        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Accommodation</span>
                        <span>{budget > 0 ? Math.round((breakdown.hotel / budget) * 100) : 0}%</span>
                        <span className="ml-auto text-zinc-400 font-normal">₹{breakdown.hotel}</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden">
                        <div style={{ width: `${budget > 0 ? (breakdown.hotel / budget) * 100 : 0}%` }} className="h-full bg-blue-500 rounded-full" />
                    </div>
                </div>

                {/* Food */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-zinc-500">
                        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-500"></div> Food</span>
                        <span>{budget > 0 ? Math.round((breakdown.food / budget) * 100) : 0}%</span>
                        <span className="ml-auto text-zinc-400 font-normal">₹{breakdown.food}</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden">
                        <div style={{ width: `${budget > 0 ? (breakdown.food / budget) * 100 : 0}%` }} className="h-full bg-orange-500 rounded-full" />
                    </div>
                </div>

                {/* Transport */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-zinc-500">
                        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-indigo-500"></div> Transport</span>
                        <span>{budget > 0 ? Math.round((breakdown.transport / budget) * 100) : 0}%</span>
                        <span className="ml-auto text-zinc-400 font-normal">₹{breakdown.transport}</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden">
                        <div style={{ width: `${budget > 0 ? (breakdown.transport / budget) * 100 : 0}%` }} className="h-full bg-indigo-500 rounded-full" />
                    </div>
                </div>

                {/* Entry/Visits */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-zinc-500">
                        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Entry Charges</span>
                        <span>{budget > 0 ? Math.round((breakdown.visit / budget) * 100) : 0}%</span>
                        <span className="ml-auto text-zinc-400 font-normal">₹{breakdown.visit}</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden">
                        <div style={{ width: `${budget > 0 ? (breakdown.visit / budget) * 100 : 0}%` }} className="h-full bg-emerald-500 rounded-full" />
                    </div>
                </div>
            </div>
        </section>
    );
};
