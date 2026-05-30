"use client";

import { useSession, signOut } from "next-auth/react";

export default function UserInfo() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <div>Loading...</div>;
  }

  if (!session) {
    return <div>Not logged in</div>;
  }

  return (
    <div>
      <p>Welcome, {session.user.name}!</p>
      <p>Email: {session.user.email}</p>
      <img
        src={session.user.image}
        alt="Profile"
        className="w-10 h-10 rounded-full"
      />
      <button onClick={() => signOut()}>Sign Out</button>
    </div>
  );
}
