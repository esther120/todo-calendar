"use client";

import { useRouter } from "next/navigation";

type HeaderProps = { nickname: string };

const Header = ({ nickname }: HeaderProps) => {
  const router = useRouter();

  const logout = async () => {
    const res = await fetch("/api/logout", { method: "POST" });
    const data = await res.json();

    if (!data.meta.success) {
      alert(data.meta.message);
      return;
    }
    router.replace("/login");
  };

  return (
    <header className="flex items-center justify-between border-b border-pink-100 bg-white px-10 py-5">
      <h1 className="text-3xl font-bold text-pink-500">TODO</h1>
      <div className="flex items-center gap-5">
        <p className="text-sm text-gray-600">Welcome {nickname}!</p>
        <button type="button" onClick={logout} className="cursor-pointer rounded-xl bg-pink-100 px-5 py-2 text-sm font-medium text-pink-600 transition hover:bg-pink-200">
          LOGOUT
        </button>
      </div>
    </header>
  );
};

export default Header;
