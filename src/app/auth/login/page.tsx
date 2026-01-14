"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Navigation, Mail, Lock, ArrowRight, Chrome } from 'lucide-react';
import Link from 'next/link';
import { auth, googleProvider } from '../../../lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const router = useRouter();

    const handleGoogleLogin = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            router.push('/dashboard');
        } catch (error: any) {
            console.error(error);
            alert("Google Sign-In failed. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md w-full"
            >
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-600/20 mb-4">
                        <Navigation className="w-6 h-6" />
                    </div>
                    <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Welcome Back</h1>
                    <p className="text-zinc-500 mt-2">Log in to WanderPlan to save your journeys</p>
                </div>

                <div className="bg-white dark:bg-neutral-900 p-8 rounded-[2rem] shadow-xl border border-neutral-200 dark:border-neutral-800">
                    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400 ml-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@example.com"
                                    className="w-full pl-12 pr-4 py-3.5 bg-neutral-50 dark:bg-neutral-800 rounded-xl outline-none border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-800 transition-all font-medium"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center px-1">
                                <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Password</label>
                                <button className="text-[10px] font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wider">Forgot?</button>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full pl-12 pr-4 py-3.5 bg-neutral-50 dark:bg-neutral-800 rounded-xl outline-none border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-800 transition-all font-medium"
                                />
                            </div>
                        </div>

                        <button className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 group">
                            Sign In
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </form>

                    <div className="relative my-8 text-center">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-zinc-100 dark:border-zinc-800"></div>
                        </div>
                        <span className="relative px-4 text-xs font-bold text-zinc-400 bg-white dark:bg-neutral-900 uppercase tracking-widest">Or continue with</span>
                    </div>

                    <div className="flex flex-col gap-4">
                        <button onClick={handleGoogleLogin} className="w-full flex items-center justify-center gap-2 py-3 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors font-semibold text-sm">
                            <Chrome className="w-4 h-4" /> Sign in with Google
                        </button>
                    </div>
                </div>

                <p className="text-center mt-8 text-sm text-zinc-500 font-medium">
                    Don't have an account? {' '}
                    <Link href="/auth/signup" className="text-blue-600 font-bold hover:underline">Create one for free</Link>
                </p>

                <div className="mt-8 text-center">
                    <Link href="/" className="text-xs font-bold text-zinc-400 hover:text-zinc-600 uppercase tracking-widest flex items-center justify-center gap-2">
                        ← Back to Planner
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}
