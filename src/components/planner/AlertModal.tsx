import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

interface AlertModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    message: string;
    type: 'success' | 'error';
    actionLabel?: string;
    onAction?: () => void;
}

export const AlertModal: React.FC<AlertModalProps> = ({
    isOpen,
    onClose,
    title,
    message,
    type,
    actionLabel,
    onAction
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        className="relative bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl p-6 max-w-sm w-full border border-zinc-100 dark:border-zinc-800"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                        >
                            <X size={20} />
                        </button>

                        <div className="flex flex-col items-center text-center">
                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${type === 'success'
                                    ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                                    : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                                }`}>
                                {type === 'success' ? (
                                    <CheckCircle className="w-8 h-8" />
                                ) : (
                                    <AlertCircle className="w-8 h-8" />
                                )}
                            </div>

                            <h3 className="text-xl font-black text-zinc-900 dark:text-white mb-2">
                                {title}
                            </h3>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium mb-6">
                                {message}
                            </p>

                            <div className="flex gap-3 w-full">
                                {actionLabel && onAction && (
                                    <button
                                        onClick={() => {
                                            onAction();
                                            onClose();
                                        }}
                                        className="flex-1 py-3 px-4 bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black rounded-xl text-sm font-bold transition-all shadow-lg hover:shadow-xl active:scale-[0.98]"
                                    >
                                        {actionLabel}
                                    </button>
                                )}
                                <button
                                    onClick={onClose}
                                    className={`${actionLabel ? 'flex-1' : 'w-full'} py-3 px-4 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 rounded-xl text-sm font-bold transition-all`}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
