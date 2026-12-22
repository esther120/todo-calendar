"use client";

import Header from "@/components/Header";
import Calendar from "@/components/Calendar";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type UserType = { id: number; email: string; nickname: string };

export default function Home() {
  const [user, setUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const res = await fetch("/api/me");
        if (res.status === 401) {
          router.replace("/login");
          return;
        }
        if (!res.ok) {
          setError(true);
          return;
        }
        const data = await res.json();
        setUser(data.data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    checkLogin();
  }, [router]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Failed to connect to the server</div>;
  if (!user) return null;

  return (
    <main className="min-h-screen bg-[#fff6fa]">
      <Header nickname={user.nickname} />
      <div className="mx-auto max-w-6xl p-8">
        <Calendar />
      </div>
    </main>
  );
}
