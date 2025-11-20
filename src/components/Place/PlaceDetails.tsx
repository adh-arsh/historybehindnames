"use client";

import useSWR from "swr";
import { useState } from "react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface PlaceDetailsProps {
    slug: string;
}

export default function PlaceDetails({ slug }: PlaceDetailsProps) {
    const { data: place, error } = useSWR(slug ? `/api/places/${slug}` : null, fetcher);
    const [activeTab, setActiveTab] = useState("read");
    const [contribution, setContribution] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleContribute = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await fetch(`/api/places/${slug}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: contribution }),
            });

            if (res.ok) {
                alert("Contribution submitted successfully! It will be visible after approval.");
                setContribution("");
                setActiveTab("read");
            } else {
                const data = await res.json();
                alert(data.error || "Failed to submit contribution.");
            }
        } catch (err) {
            console.error(err);
            alert("An error occurred.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (error) return <div className="p-4 text-red-500">Failed to load place details.</div>;
    if (!place) return <div className="p-4">Loading...</div>;

    const latestRevision = place.revisions?.[0];

    return (
        <div className="p-6">
            <h1 className="text-4xl font-bold mb-2">{place.name}</h1>
            <p className="text-xl text-gray-600 mb-4">{place.meaning}</p>

            <div className="flex border-b mb-4">
                <button
                    className={`px-4 py-2 ${activeTab === "read" ? "border-b-2 border-blue-500 font-bold" : ""}`}
                    onClick={() => setActiveTab("read")}
                >
                    Read
                </button>
                <button
                    className={`px-4 py-2 ${activeTab === "history" ? "border-b-2 border-blue-500 font-bold" : ""}`}
                    onClick={() => setActiveTab("history")}
                >
                    History
                </button>
                <button
                    className={`px-4 py-2 ${activeTab === "contribute" ? "border-b-2 border-blue-500 font-bold" : ""}`}
                    onClick={() => setActiveTab("contribute")}
                >
                    Contribute
                </button>
            </div>

            {activeTab === "read" && (
                <div>
                    {latestRevision ? (
                        <div className="prose max-w-none">
                            <div dangerouslySetInnerHTML={{ __html: latestRevision.content }} />
                            <p className="text-sm text-gray-500 mt-4">
                                Last edited by {latestRevision.author?.name || "Unknown"} on {new Date(latestRevision.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    ) : (
                        <div className="text-gray-500 italic">
                            No history available yet. Be the first to contribute!
                        </div>
                    )}
                </div>
            )}

            {activeTab === "history" && (
                <div>
                    <p>Revision history will be shown here.</p>
                </div>
            )}

            {activeTab === "contribute" && (
                <div className="mt-4">
                    <h3 className="text-xl font-bold mb-2">Contribute to {place.name}</h3>
                    <p className="mb-4 text-gray-600">
                        Share your knowledge about the history and meaning of this place.
                        Your submission will be reviewed by the community.
                    </p>
                    <form onSubmit={handleContribute}>
                        <div className="mb-4">
                            <label className="block mb-1 font-semibold">Content (Markdown supported)</label>
                            <textarea
                                className="w-full border p-2 rounded h-40"
                                value={contribution}
                                onChange={(e) => setContribution(e.target.value)}
                                placeholder="Write the history and etymology here..."
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Submitting..." : "Submit Contribution"}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
