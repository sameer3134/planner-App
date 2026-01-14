"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Navigation,
    Calendar,
    MapPin,
    Plus,
    MoreHorizontal,
    Clock,
    CreditCard,
    ArrowUpRight,
    Search,
    Filter,
    LayoutGrid,
    List as ListIcon,
    Bell,
    ChevronRight,
    Compass,
    Settings,
    Heart,
    LogOut
} from 'lucide-react';
import Link from 'next/link';

import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Trash2, Loader2 } from 'lucide-react';

// ... existing imports ...

export default function DashboardPage() {
    const [view, setView] = useState<'grid' | 'list'>('grid');
    const [activeTab, setActiveTab] = useState('All');
    const [plans, setPlans] = useState<any[]>([]);
    const [loadingPlans, setLoadingPlans] = useState(true);
    const { user, loading, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;
        if (!user) {
            router.push('/auth/login');
            return;
        }

        const q = query(
            collection(db, "plans"),
            where("userId", "==", user.uid)
            // orderBy("createdAt", "desc") // Requires index, skip for now or handle later
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedPlans = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setPlans(fetchedPlans);
            setLoadingPlans(false);
        });

        return () => unsubscribe();
    }, [user, loading, router]);

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        e.stopPropagation();
        if (confirm("Are you sure you want to delete this plan?")) {
            await deleteDoc(doc(db, "plans", id));
        }
    };


    // Loading State
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-[#050505]">
                <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-500">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-blue-600/20">
                        <Navigation className="w-8 h-8 animate-pulse" />
                    </div>
                    <div className="flex items-center gap-2 text-zinc-400 font-bold text-sm">
                        <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                        <span>Loading your dashboard...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-50 dark:bg-[#050505] text-zinc-900 dark:text-zinc-100 font-sans selection:bg-blue-100 selection:text-blue-900">
            {/* Left Sidebar - Desktop */}
            <aside className="fixed left-0 top-0 h-full w-20 lg:w-64 bg-white dark:bg-neutral-950 border-r border-zinc-200 dark:border-zinc-800 z-50 flex flex-col items-center lg:items-start py-8 px-4 transition-all">
                <div className="flex items-center gap-3 mb-12 px-2">
                    <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                        <Navigation className="w-5 h-5" />
                    </div>
                    <span className="font-black text-xl tracking-tight hidden lg:block">WanderPlan.</span>
                </div>

                <nav className="flex-1 w-full space-y-2">
                    <SidebarItem icon={<Calendar size={20} />} label="My Plans" active />
                </nav>

                <div className="w-full space-y-6">
                    <SidebarItem icon={<Settings size={20} />} label="Settings" />
                    <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-3 px-2">
                        {user?.photoURL ? (
                            <img src={user.photoURL} className="w-10 h-10 rounded-xl shadow-inner object-cover" alt="Profile" />
                        ) : (
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 shadow-inner flex items-center justify-center text-white font-bold">
                                {user?.displayName?.[0] || 'T'}
                            </div>
                        )}
                        <div className="hidden lg:block flex-1 min-w-0">
                            <p className="text-xs font-bold leading-none truncate">{user?.displayName || 'Traveler'}</p>
                            <p className="text-[10px] text-zinc-400 font-medium pt-1 truncate">{user?.email}</p>
                        </div>
                        <button onClick={() => logout()} className="text-zinc-400 hover:text-red-500 transition-colors p-1">
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="pl-20 lg:pl-64 transition-all">
                {/* Header */}
                <header className="h-20 flex items-center justify-between px-6 lg:px-10 sticky top-0 bg-neutral-50/80 dark:bg-[#050505]/80 backdrop-blur-xl z-40 border-b border-transparent">
                    <div className="flex-1 max-w-xl relative hidden md:block group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-blue-500 transition-colors" />
                        <input
                            placeholder="Find a journey..."
                            className="w-full pl-11 pr-4 py-2.5 bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all shadow-sm"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2.5 bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-500 hover:text-blue-600 transition-all shadow-sm relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-neutral-900" />
                        </button>
                        <Link href="/">
                            <button className="flex items-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-5 py-2.5 rounded-2xl text-sm font-bold shadow-lg transition-all active:scale-95 hover:shadow-zinc-500/20">
                                <Plus className="w-4 h-4" />
                                Start Travel
                            </button>
                        </Link>
                    </div>
                </header>

                <div className="px-6 lg:px-10 py-8 lg:py-12">
                    {/* Hero Section */}
                    <div className="mb-12">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-2 mb-3"
                        >
                            <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded text-[10px] font-bold uppercase tracking-wider">Active Workspace</span>
                        </motion.div>
                        <motion.h1
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-4xl lg:text-5xl font-black tracking-tight mb-4"
                        >
                            Ready for <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">takeoff?</span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-zinc-500 dark:text-zinc-400 font-medium text-lg leading-snug max-w-lg"
                        >
                            Choose one of your curated escapes or design a completely new adventure from scratch.
                        </motion.p>
                    </div>

                    {/* View Controls & Tabs */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
                        <div className="flex p-1 bg-white dark:bg-neutral-900 rounded-[1.25rem] border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-x-auto scrollbar-none">
                            {['All', 'Upcoming', 'Draft', 'Past'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={cn(
                                        "px-6 py-2 rounded-xl text-xs font-black transition-all whitespace-nowrap",
                                        activeTab === tab
                                            ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md"
                                            : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                                    )}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex p-1 bg-zinc-100 dark:bg-neutral-800 rounded-xl">
                                <button onClick={() => setView('grid')} className={cn("p-2 rounded-lg transition-all", view === 'grid' ? "bg-white dark:bg-neutral-700 shadow-sm text-blue-600" : "text-zinc-400")}><LayoutGrid size={18} /></button>
                                <button onClick={() => setView('list')} className={cn("p-2 rounded-lg transition-all", view === 'list' ? "bg-white dark:bg-neutral-700 shadow-sm text-blue-600" : "text-zinc-400")}><ListIcon size={18} /></button>
                            </div>
                            <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-600 shadow-sm hover:bg-zinc-50 dark:hover:bg-neutral-800 transition-all">
                                <Filter size={14} />
                                Filter
                            </button>
                        </div>
                    </div>

                    {/* Plans Feed */}
                    <div className={cn(
                        "grid gap-8",
                        view === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
                    )}>
                        <AnimatePresence>
                            {loadingPlans ? (
                                <div className="col-span-full py-20 text-center text-zinc-400">Loading your journeys...</div>
                            ) : plans.length === 0 ? (
                                <div className="col-span-full py-20 text-center text-zinc-400">You haven't saved any plans yet.</div>
                            ) : (
                                plans.map((plan, index) => (
                                    <PlanCard key={plan.id} plan={plan} index={index} view={view} onDelete={(e: any) => handleDelete(e, plan.id)} />
                                ))
                            )}

                            {/* Empty/Add Card */}
                            {view === 'grid' && (
                                <Link href="/">
                                    <motion.div
                                        whileHover={{ y: -5, borderColor: '#3b82f6' }}
                                        className="h-full min-h-[400px] border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] flex flex-col items-center justify-center p-10 cursor-pointer group transition-all bg-white/50 dark:bg-neutral-900/50 backdrop-blur-sm"
                                    >
                                        <div className="w-20 h-20 rounded-3xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-blue-600 transition-all duration-500">
                                            <Plus className="w-8 h-8 text-blue-600 group-hover:text-white transition-colors" />
                                        </div>
                                        <h4 className="text-xl font-black mb-2 text-center tracking-tight">Expand Your World</h4>
                                        <p className="text-sm text-zinc-400 text-center font-medium max-w-[200px]">Design a new itinerary tailored to your next dream destination.</p>
                                    </motion.div>
                                </Link>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </main>
        </div>
    );
}

function SidebarItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
    return (
        <button className={cn(
            "w-full flex items-center gap-4 py-3.5 px-4 rounded-2xl transition-all group",
            active
                ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 shadow-[0_0_20px_rgba(59,130,246,0.1)]"
                : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-neutral-900"
        )}>
            <div className={cn("transition-colors", active ? "text-blue-600" : "group-hover:text-blue-500")}>
                {icon}
            </div>
            <span className="font-black text-sm tracking-tight hidden lg:block uppercase tracking-wider">{label}</span>
        </button>
    );
}

function PlanCard({ plan, index, view, onDelete }: { plan: any, index: number, view: 'grid' | 'list', onDelete: (e: any) => void }) {
    const formattedDate = plan.createdAt ? new Date(plan.createdAt).toLocaleDateString() : 'Date N/A';
    const participants = plan.travelers || plan.participants || 1;
    const completion = plan.status === 'Completed' ? 100 : plan.status === 'Draft' ? 30 : 0;

    if (view === 'list') {
        return (
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-neutral-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-4 flex items-center gap-6 group hover:shadow-xl transition-all"
            >
                <img src={plan.image} className="w-24 h-24 rounded-2xl object-cover shrink-0" alt={plan.title} />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-lg font-black tracking-tight">{plan.title}</h3>
                        <span className={cn(
                            "px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                            plan.status === 'Upcoming' ? "bg-green-100 text-green-700" :
                                plan.status === 'Draft' ? "bg-blue-100 text-blue-700" :
                                    "bg-zinc-100 text-zinc-600"
                        )}>
                            {plan.status}
                        </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-bold text-zinc-400">
                        <span className="flex items-center gap-1"><MapPin size={12} /> {plan.destination}</span>
                        <span className="flex items-center gap-1"><Calendar size={12} /> {plan.date}</span>
                    </div>
                </div>
                <div className="text-right px-4 hidden sm:block">
                    <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Budget</p>
                    <p className="text-lg font-black">₹{plan.budget?.toLocaleString()}</p>
                </div>
                <button
                    onClick={onDelete}
                    className="p-4 rounded-2xl bg-zinc-50 dark:bg-neutral-800 text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-all"
                    title="Delete Plan"
                >
                    <Trash2 size={20} />
                </button>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, type: "spring", stiffness: 200, damping: 25 }}
            className="group relative flex flex-col h-[480px] bg-white dark:bg-neutral-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm hover:shadow-[0_40px_80px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_40px_80px_rgba(0,0,0,0.3)] transition-all duration-700"
        >
            <div className="relative h-56 overflow-hidden">
                <img
                    src={plan.image}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    alt={plan.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                <div className="absolute top-6 left-6 flex gap-2">
                    <span className={cn(
                        "px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest backdrop-blur-md border border-white/20",
                        plan.status === 'Upcoming' ? "bg-green-500/80 text-white" :
                            plan.status === 'Draft' ? "bg-blue-500/80 text-white" :
                                "bg-zinc-900/80 text-white"
                    )}>
                        {plan.status}
                    </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6">
                    <div className="flex items-center gap-2 text-white/70 text-[10px] uppercase font-black tracking-widest mb-1">
                        <MapPin size={10} className="text-blue-400" />
                        {plan.destination}
                    </div>
                    <h3 className="text-2xl font-black text-white leading-tight line-clamp-2">{plan.title}</h3>
                </div>
            </div>

            <div className="flex-1 p-8 flex flex-col">
                <div className="grid grid-cols-2 gap-6 mb-8">
                    <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Duration</p>
                        <div className="flex items-center gap-2 text-sm font-black dark:text-white">
                            <Clock size={14} className="text-blue-500" />
                            {plan.duration} Days
                        </div>
                    </div>
                    <div className="space-y-1 text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Budget</p>
                        <div className="flex items-center justify-end gap-2 text-sm font-black dark:text-white">
                            <CreditCard size={14} className="text-orange-500" />
                            ₹{plan.budget?.toLocaleString()}
                        </div>
                    </div>
                </div>

                <div className="mb-auto">
                    <div className="flex justify-between items-center mb-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Discovery Progress</p>
                        <p className="text-[10px] font-black text-blue-600">{completion}%</p>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${completion}%` }}
                            transition={{ duration: 1, delay: 0.5 }}
                            className="h-full bg-gradient-to-r from-blue-600 to-indigo-400 rounded-full"
                        />
                    </div>
                </div>

                <div className="pt-8 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800">
                    <div className="flex -space-x-2">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-neutral-900 bg-zinc-100 dark:bg-neutral-800 flex items-center justify-center overflow-hidden">
                                <img src={`https://i.pravatar.cc/150?u=${i + index}`} alt="User" />
                            </div>
                        ))}
                        {participants > 3 && (
                            <div className="w-8 h-8 rounded-full border-2 border-white dark:border-neutral-900 bg-zinc-100 dark:bg-neutral-800 flex items-center justify-center text-[10px] font-bold text-zinc-400">
                                +{participants - 3}
                            </div>
                        )}
                    </div>

                    <Link href={`/plan/${plan.id}`} className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all duration-300">
                        Explore
                        <ArrowUpRight size={14} />
                    </Link>
                </div>
            </div>

            <button
                onClick={onDelete}
                className="absolute top-4 right-4 p-2 bg-black/20 backdrop-blur-md rounded-xl text-white opacity-0 group-hover:opacity-100 transition-all active:scale-95 hover:bg-red-500/80"
                title="Delete Plan"
            >
                <Trash2 size={18} />
            </button>
        </motion.div>
    );
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}
