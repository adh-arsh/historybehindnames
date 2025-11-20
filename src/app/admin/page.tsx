"use client";

import useSWR from "swr";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface Revision {
    id: string;
    content: string;
    createdAt: string;
    place: { name: string; slug: string };
    author: { name: string; email: string };
}

export default function AdminDashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const { data: revisions, mutate } = useSWR<Revision[]>("/api/admin/revisions", fetcher);

    useEffect(() => {
        if (status === "unauthenticated") router.push("/auth/signin");
    }, [status, router]);

    if (status === "loading") return <div>Loading...</div>;
    if (!session || session.user.role !== "ADMIN") return <div>Unauthorized</div>;

    const handleAction = async (id: string, action: "APPROVED" | "REJECTED") => {
        await fetch("/api/admin/revisions", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, status: action }),
        });
        mutate();
    };

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
            <h2 className="text-xl font-semibold mb-4">Pending Revisions</h2>

            {revisions?.length === 0 && <p>No pending revisions.</p>}

            <div className="grid gap-4">
                {revisions?.map((rev) => (
                    <div key={rev.id} className="border p-4 rounded shadow bg-white">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h3 className="font-bold text-lg">{rev.place.name}</h3>
                                <p className="text-sm text-gray-600">By {rev.author.name} ({rev.author.email})</p>
                                <p className="text-xs text-gray-500">{new Date(rev.createdAt).toLocaleString()}</p>
                            </div>
                            <div className="space-x-2">
                                <button
                                    onClick={() => handleAction(rev.id, "APPROVED")}
                                    className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                                >
                                    Approve
                                </button>
                                <button
                                    onClick={() => handleAction(rev.id, "REJECTED")}
                                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                                >
                                    Reject
                                </button>
                            </div>
                        </div>
                        <div className="bg-gray-50 p-3 rounded text-sm whitespace-pre-wrap">
                            {rev.content}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
