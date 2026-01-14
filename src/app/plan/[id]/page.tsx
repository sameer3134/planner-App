"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { db } from '../../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import Planner from '../../../components/Planner';
import { Loader2 } from 'lucide-react';

export default function PlanPage() {
    const params = useParams();
    const router = useRouter();
    const [initialData, setInitialData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPlan = async () => {
            if (!params?.id) return;

            try {
                const docRef = doc(db, "plans", params.id as string);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setInitialData(docSnap.data());
                } else {
                    alert("Plan not found");
                    router.push('/dashboard');
                }
            } catch (error) {
                console.error("Error fetching plan:", error);
                alert("Error loading plan");
            } finally {
                setLoading(false);
            }
        };

        fetchPlan();
    }, [params, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!initialData) return null;

    return <Planner initialData={initialData} />;
}
