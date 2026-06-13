"use client";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";

const EMOJIS = ["😄", "😊", "🙂", "😐", "😔", "🥳", "😂", "❤️", "🔥", "✨"];

const AddInteractionPage = () => {
  const router = useRouter();
  const id = useParams().id;
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [activity, setActivity] = useState("");
  const [newDetail, setNewDetail] = useState("");
  const [rating, setRating] = useState(3);
  const [emoji, setEmoji] = useState("😊");
  const [friendName, setFriendName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const RATING_LABELS = { 1: "Rough", 2: "Meh", 3: "Good", 4: "Great", 5: "Amazing" };
  const RATING_COLORS = { 1: "text-red-500", 2: "text-orange-400", 3: "text-amber-400", 4: "text-emerald-500", 5: "text-green-500" };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch(`/api/friends/${id}/interactions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ date, activity, newDetail, rating: Number(rating), emoji }),
      });
      if (response.ok) router.push(`/friend/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) { router.push("/login"); return; }
    fetch(`/api/friends/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    }).then((r) => r.json()).then((d) => setFriendName(d.name));
  }, [id]);

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center">
        <Link href={`/friend/${id}`} className="text-slate-500 hover:text-green-600 transition-colors text-sm font-medium">
          ← Back to {friendName}
        </Link>
      </nav>

      <div className="max-w-lg mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Log Interaction</h1>
          <p className="text-slate-500 mt-1">How did it go with {friendName}?</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-green-300"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">What did you do?</label>
            <input
              type="text"
              value={activity}
              required
              placeholder="e.g. Grabbed coffee, went hiking..."
              onChange={(e) => setActivity(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-green-300"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Something new you learned (optional)</label>
            <input
              type="text"
              value={newDetail}
              placeholder="e.g. They love hiking..."
              onChange={(e) => setNewDetail(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-green-300"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Vibe Rating — <span className={`font-bold ${RATING_COLORS[rating]}`}>{RATING_LABELS[rating]}</span>
            </label>
            <div className="flex justify-between gap-2">
              {[1, 2, 3, 4, 5].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRating(val)}
                  className={`flex-1 py-3 rounded-xl font-bold text-sm border-2 transition-all ${
                    rating === val
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-slate-200 text-slate-400 hover:border-slate-300"
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">Pick an emoji</label>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`text-2xl w-11 h-11 rounded-xl border-2 transition-all flex items-center justify-center ${
                    emoji === e ? "border-green-500 bg-green-50" : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold py-3 rounded-xl transition-colors mt-2"
          >
            {submitting ? "Saving..." : "Save Interaction"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddInteractionPage;
