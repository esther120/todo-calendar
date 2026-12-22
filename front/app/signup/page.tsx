"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type SignupType = { email: string; password: string; nickname: string };

export default function Signup() {
  const [values, setValues] = useState<SignupType>({ email: "", password: "", nickname: "" });
  const router = useRouter();

  const signup = async () => {
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });

    const data = await res.json();

    if (!data.meta.success) {
      alert(data.meta.message);
      return;
    }
    alert("signup success");
    router.push("/login");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff6fa] px-4">
      <section className="w-full max-w-md rounded-3xl border border-pink-100 bg-white p-10 shadow-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-pink-600">TODO</h1>
          <p className="mt-3 text-sm text-gray-500">step by step everyday</p>
        </div>

        <div className="mb-8 flex rounded-xl bg-pink-50 p-1">
          <Link href="/login" className="flex-1 rounded-lg py-3 text-center text-gray-500">
            LOGIN
          </Link>
          <Link href="/signup" className="flex-1 rounded-lg bg-white py-3 text-center font-semibold text-pink-600 shadow-sm">
            SIGNUP
          </Link>
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-medium text-gray-700">
              EMAIL
            </label>
            <input
              id="email"
              type="email"
              placeholder="hello@example.com"
              value={values.email}
              onChange={(e) => {
                setValues((prev) => ({
                  ...prev,
                  email: e.target.value,
                }));
              }}
              className="rounded-xl border border-pink-200 px-4 py-3 text-gray-800 outline-none focus:border-pink-400"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-medium text-gray-700">
              PASSWORD
            </label>
            <input
              id="password"
              type="password"
              placeholder="please set your password"
              value={values.password}
              onChange={(e) => {
                setValues((prev) => ({
                  ...prev,
                  password: e.target.value,
                }));
              }}
              className="rounded-xl border border-pink-200 px-4 py-3 text-gray-800 outline-none focus:border-pink-400"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="nickname" className="text-sm font-medium text-gray-700">
              NICKNAME
            </label>
            <input
              id="nickname"
              type="text"
              placeholder="please set your nickname"
              value={values.nickname}
              onChange={(e) => {
                setValues((prev) => ({
                  ...prev,
                  nickname: e.target.value,
                }));
              }}
              className="rounded-xl border border-pink-200 px-4 py-3 text-gray-800 outline-none focus:border-pink-400"
            />
          </div>

          <button type="button" onClick={signup} className="mt-2 cursor-pointer rounded-xl bg-pink-600 py-3 font-semibold text-white transition hover:bg-pink-700">
            SIGNUP
          </button>
        </div>
      </section>
    </main>
  );
}
