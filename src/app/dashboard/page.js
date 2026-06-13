"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import jwt from "jsonwebtoken";
import { useRouter } from "next/navigation";
import Spinner from "@/app/components/Spinner";

const AVATAR_COLORS = [
  "bg-green-500", "bg-pink-500", "bg-blue-500",
  "bg-emerald-500", "bg-amber-500", "bg-rose-500",
];

const getColor = (name) => AVATAR_COLORS[name?.charCodeAt(0) % AVATAR_COLORS.length];

const DashboardPage = () => {
  const [friends, setFriends] = useState([]);
  const [recentInteractions, setRecentInteractions] = useState([]);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchFriends = async () => {
    const response = await fetch("/api/friends", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (response.ok) setFriends(await response.json());
  };

  const fetchRecentInteractions = async () => {
    const response = await fetch("/api/recentInteractions", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (response.ok) setRecentInteractions(await response.json());
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    const decoded = jwt.decode(token);
    setUsername(decoded.username);
    Promise.all([fetchFriends(), fetchRecentInteractions()]).then(() => setLoading(false));
  }, []);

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
        <span className="text-xl font-bold text-green-600 tracking-tight">VibeCheck</span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500">Hey, <span className="font-semibold text-slate-700">{username}</span> 👋</span>
          <button
            onClick={handleLogout}
            className="text-sm px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Log out
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Your People</h1>
            <p className="text-slate-500 mt-1">Track the relationships that matter most.</p>
          </div>
          <Link href="/add">
            <button className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm">
              + Add Friend
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Friends */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Friends ({friends.length})</h2>
            {friends.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <p className="text-4xl mb-3">👥</p>
                <p className="text-slate-500">No friends yet. Add someone to get started.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {friends.map((friend) => (
                  <Link href={`/friend/${friend._id}`} key={friend._id}>
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-green-300 hover:shadow-md transition-all cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full ${getColor(friend.name)} flex items-center justify-center text-white font-bold text-lg flex-shrink-0`}>
                          {friend.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 group-hover:text-green-600 transition-colors truncate">{friend.name}</p>
                          <p className="text-sm text-slate-400 truncate">
                            {friend.interactions?.length || 0} interaction{friend.interactions?.length !== 1 ? "s" : ""}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Interactions */}
          <div>
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Recent Activity</h2>
            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
              {recentInteractions.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-3xl mb-2">✨</p>
                  <p className="text-sm text-slate-400">No interactions yet.</p>
                </div>
              ) : (
                recentInteractions.slice(0, 6).map((interaction, i) => (
                  <div key={i} className="px-5 py-4">
                    <p className="text-sm font-medium text-slate-700">{interaction.activity}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      with <span className="text-green-500 font-medium">{interaction.friendName}</span>
                      {" · "}{format(new Date(interaction.date), "MMM d")}
                    </p>
                    <div className="flex mt-1.5">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <span key={j} className={`text-xs ${j < interaction.rating ? "text-amber-400" : "text-slate-200"}`}>★</span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
