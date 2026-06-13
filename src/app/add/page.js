"use client";
import FriendForm from "../components/FriendForm";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const AddFriendPage = () => {
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem("token")) router.push("/login");
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-4">
        <Link href="/dashboard" className="text-slate-500 hover:text-green-600 transition-colors text-sm font-medium">
          ← Dashboard
        </Link>
      </nav>
      <div className="max-w-lg mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Add a Friend</h1>
          <p className="text-slate-500 mt-1">Who do you want to keep in touch with?</p>
        </div>
        <FriendForm />
      </div>
    </div>
  );
};

export default AddFriendPage;
