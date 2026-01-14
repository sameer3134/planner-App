"use client";

import React, { useState } from 'react';
import { debugGeminiAction } from '@/app/actions/debugGemini';
import { Terminal, Bug, Play, CheckCircle2, XCircle } from 'lucide-react';
import Link from 'next/link';

export default function DebugPage() {
    const [results, setResults] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);

    const [firebaseStatus, setFirebaseStatus] = useState<any>(null);

    const runDebug = async () => {
        setIsLoading(true);
        setResults(null);
        setFirebaseStatus(null);

        try {
            // 1. Check Gemini
            const data = await debugGeminiAction();
            setResults(data);

            // 2. Check Firebase
            setFirebaseStatus({ status: 'checking', message: 'Attempting to reach Firestore...' });

            try {
                // Dynamic import to avoid SSR issues if any, though standard import is fine
                const { db, auth } = await import('@/lib/firebase');
                const { collection, addDoc, doc, deleteDoc, getDoc } = await import('firebase/firestore');

                // Check if user is signed in
                if (!auth.currentUser) {
                    throw new Error("You must be signed in to Run Connection Test. Please sign in via the app first.");
                }

                // Test Write
                const debugRef = await addDoc(collection(db, "_debug_health_check"), {
                    timestamp: new Date().toISOString(),
                    test: "connectivity_check",
                    uid: auth.currentUser.uid
                });

                // Test Read
                const docSnap = await getDoc(debugRef);
                if (!docSnap.exists()) throw new Error("Write succeeded but Read failed.");

                // Test Delete
                await deleteDoc(debugRef);

                setFirebaseStatus({ status: 'success', message: 'Firestore connection healthy! Read/Write/Delete verified.' });
            } catch (fbError: any) {
                console.error("Firebase Debug Error:", fbError);
                setFirebaseStatus({
                    status: 'error',
                    message: `Connection Failed: ${fbError.message || "Unknown error"}. Check console for details.`
                });
            }

        } catch (e: any) {
            setResults({ error: e.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-950 text-white p-8 font-mono">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-800">
                    <div className="flex items-center gap-3">
                        <Bug className="text-rose-500 w-8 h-8" />
                        <h1 className="text-2xl font-bold">Travel Intelligence Debugger</h1>
                    </div>
                    <Link href="/" className="text-xs text-zinc-500 hover:text-white transition-colors">← Back to App</Link>
                </div>

                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6 mb-8">
                    <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <Terminal className="w-4 h-4" /> System Health Check
                    </h2>
                    <p className="text-zinc-400 text-sm mb-6">This will test your <b>GEMINI_API_KEY</b> against all available model versions to find which one your account supports.</p>

                    <button
                        onClick={runDebug}
                        disabled={isLoading}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-bold transition-all"
                    >
                        {isLoading ? "Analyzing..." : "Run Connection Test"}
                        {!isLoading && <Play className="w-4 h-4" />}
                    </button>
                </div>

                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6 mb-8">
                    <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <Terminal className="w-4 h-4" /> Database Connectivity
                    </h2>
                    {firebaseStatus ? (
                        <div className={`p-4 rounded-xl border ${firebaseStatus.status === 'success'
                            ? 'bg-green-900/20 border-green-900/50 text-green-400'
                            : firebaseStatus.status === 'error'
                                ? 'bg-red-900/20 border-red-900/50 text-red-400'
                                : 'bg-blue-900/20 border-blue-900/50 text-blue-400'
                            }`}>
                            <div className="flex items-center gap-2 mb-1">
                                {firebaseStatus.status === 'success' && <CheckCircle2 className="w-5 h-5" />}
                                {firebaseStatus.status === 'error' && <XCircle className="w-5 h-5" />}
                                {firebaseStatus.status === 'checking' && <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
                                <span className="font-bold uppercase tracking-widest text-xs">Firestore Status</span>
                            </div>
                            <p className="font-mono text-sm">{firebaseStatus.message}</p>
                        </div>
                    ) : (
                        <p className="text-zinc-500 text-sm">Run connection test to verify database access.</p>
                    )}
                </div>

                {results && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">Environment Check</h3>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    {results.env?.present ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                                    <span className="text-sm">API Key Present: {results.env?.present ? "YES" : "NO"}</span>
                                </div>
                                <div className="text-xs text-zinc-500 ml-6">Key Preview: {results.env?.preview}</div>
                            </div>
                        </div>

                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
                            <div className="p-4 bg-zinc-800/50 border-b border-zinc-800 text-xs font-bold uppercase tracking-widest text-zinc-400">Model Connectivity Results</div>
                            <div className="divide-y divide-zinc-800">
                                {results.models && Object.entries(results.models).map(([model, status]: [string, any]) => (
                                    <div key={model} className="p-4 flex items-start gap-4">
                                        {status.includes("SUCCESS") ? <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" /> : <XCircle className="w-5 h-5 text-rose-500 shrink-0" />}
                                        <div className="flex-1 min-w-0">
                                            <div className="font-bold text-sm mb-1">{model}</div>
                                            <div className={cn("text-xs font-medium break-words", status.includes("SUCCESS") ? "text-green-400" : "text-rose-400 opacity-80")}>
                                                {status}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}
