"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import Link from "next/link";
import LineChart from "@/app/components/LineChart";
import Spinner from "@/app/components/Spinner";

const RATING_LABELS = { 1: "Rough", 2: "Meh", 3: "Good", 4: "Great", 5: "Amazing" };
const RATING_COLORS = { 1: "text-red-500", 2: "text-orange-400", 3: "text-amber-400", 4: "text-emerald-500", 5: "text-green-500" };

const FriendPage = () => {
  const router = useRouter();
  const [friend, setFriend] = useState({ interactions: [] });
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editAbout, setEditAbout] = useState("");
  const { id } = useParams();

  const fetchFriend = async () => {
    try {
      const response = await fetch(`/api/friends/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (response.ok) {
        setFriend(data);
        setEditName(data.name);
        setEditAbout(data.about?.join(", ") || "");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const response = await fetch(`/api/friends/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: editName, about: editAbout.split(",").map((s) => s.trim()) }),
    });
    if (response.ok) {
      setFriend(await response.json());
      setIsEditing(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) router.push("/login");
    fetchFriend();
  }, [id]);

  const labels = friend.interactions.map((i) => format(new Date(i.date), "MM/dd"));
  const data = friend.interactions.map((i) => i.rating);
  const avgRating = data.length ? (data.reduce((a, b) => a + b, 0) / data.length).toFixed(1) : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 text-slate-500 hover:text-green-600 transition-colors text-sm font-medium">
          ← Dashboard
        </Link>
        <Link href={`/friend/${id}/add-interaction`}>
          <button className="bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors">
            + Log Interaction
          </button>
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10">
        {/* Friend Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
          {isEditing ? (
            <div className="flex flex-col gap-3">
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="text-2xl font-bold text-slate-800 border border-slate-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-300"
              />
              <input
                value={editAbout}
                onChange={(e) => setEditAbout(e.target.value)}
                placeholder="Details, comma-separated"
                className="text-sm text-slate-500 border border-slate-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-300"
              />
              <div className="flex gap-2 mt-1">
                <button onClick={handleSave} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors">Save</button>
                <button onClick={() => setIsEditing(false)} className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-xl text-sm font-semibold transition-colors">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">{friend.name}</h1>
                <div className="flex flex-wrap gap-2 mt-3">
                  {friend.about?.map((detail, i) => (
                    <span key={i} className="bg-green-50 text-green-700 text-xs font-medium px-3 py-1 rounded-full border border-green-100">
                      {detail}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                {avgRating && (
                  <div className="text-center">
                    <p className="text-2xl font-bold text-amber-400">★ {avgRating}</p>
                    <p className="text-xs text-slate-400">avg vibe</p>
                  </div>
                )}
                <button onClick={() => setIsEditing(true)} className="text-sm px-3 py-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors">
                  Edit
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Chart */}
        {data.length > 1 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">Vibe Over Time</h2>
            <LineChart ratings={data} dates={labels} />
          </div>
        )}

        {/* Interactions */}
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">
          Interactions ({friend.interactions?.length || 0})
        </h2>
        {friend.interactions?.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <p className="text-4xl mb-3">💬</p>
            <p className="text-slate-500 mb-4">No interactions logged yet.</p>
            <Link href={`/friend/${id}/add-interaction`}>
              <button className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors">
                Log your first one
              </button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {[...friend.interactions].reverse().map((interaction, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{interaction.emoji || "👍"}</span>
                      <p className="font-semibold text-slate-800">{interaction.activity}</p>
                    </div>
                    {interaction.newDetail && (
                      <p className="text-sm text-slate-500 mt-1">
                        <span className="font-medium text-slate-600">Learned: </span>{interaction.newDetail}
                      </p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`font-bold text-lg ${RATING_COLORS[interaction.rating]}`}>
                      {Array.from({ length: interaction.rating }).map((_, j) => <span key={j}>★</span>)}
                    </p>
                    <p className={`text-xs font-medium ${RATING_COLORS[interaction.rating]}`}>{RATING_LABELS[interaction.rating]}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-3">{format(new Date(interaction.date), "MMMM d, yyyy")}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FriendPage;
