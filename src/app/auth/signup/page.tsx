"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Navigation, Mail, Lock, User, ArrowRight, Github, Chrome } from 'lucide-react';
import Link from 'next/link';

export default function SignupPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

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
                    <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Join WanderPlan</h1>
                    <p className="text-zinc-500 mt-2">Start saving your dream travel itineraries today</p>
                </div>

                <div className="bg-white dark:bg-neutral-900 p-8 rounded-[2rem] shadow-xl border border-neutral-200 dark:border-neutral-800">
                    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400 ml-1">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="John Doe"
                                    className="w-full pl-12 pr-4 py-3.5 bg-neutral-50 dark:bg-neutral-800 rounded-xl outline-none border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-800 transition-all font-medium"
                                />
                            </div>
                        </div>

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
                            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400 ml-1 text-left block">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Create a strong password"
                                    className="w-full pl-12 pr-4 py-3.5 bg-neutral-50 dark:bg-neutral-800 rounded-xl outline-none border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-800 transition-all font-medium"
                                />
                            </div>
                        </div>

                        <button className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 group">
                            Create Account
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </form>

                    <div className="relative my-8 text-center">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-zinc-100 dark:border-zinc-800"></div>
                        </div>
                        <span className="relative px-4 text-xs font-bold text-zinc-400 bg-white dark:bg-neutral-900 uppercase tracking-widest">Or sign up with</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button className="flex items-center justify-center gap-2 py-3 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors font-semibold text-sm">
                            <Chrome className="w-4 h-4" /> Google
                        </button>
                        <button className="flex items-center justify-center gap-2 py-3 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors font-semibold text-sm">
                            <Github className="w-4 h-4" /> GitHub
                        </button>
                    </div>
                </div>

                <p className="text-center mt-8 text-sm text-zinc-500 font-medium">
                    Already have an account? {' '}
                    <Link href="/auth/login" className="text-blue-600 font-bold hover:underline">Log in</Link>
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
