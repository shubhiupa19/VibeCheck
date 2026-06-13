"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const FriendForm = () => {
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch("api/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ name, about: about.split(",").map((s) => s.trim()).filter(Boolean) }),
      });
      if (response.ok) router.push("/dashboard");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 flex flex-col gap-5">
      <div>
        <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-2">Name</label>
        <input
          type="text"
          id="name"
          required
          placeholder="e.g. Alex"
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-green-300"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="about" className="block text-sm font-semibold text-slate-700 mb-1">About them</label>
        <p className="text-xs text-slate-400 mb-2">Comma-separated facts — e.g. &ldquo;Met in college, loves hiking, from NYC&rdquo;</p>
        <input
          type="text"
          id="about"
          placeholder="Met in college, loves hiking..."
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-green-300"
          value={about}
          onChange={(e) => setAbout(e.target.value)}
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold py-3 rounded-xl transition-colors"
      >
        {submitting ? "Adding..." : "Add Friend"}
      </button>
    </form>
  );
};

export default FriendForm;
