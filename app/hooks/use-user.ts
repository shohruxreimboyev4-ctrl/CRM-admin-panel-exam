"use client";

import { useState, useEffect } from "react";
import Cookies from "js-cookie";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  image?: string;
  createdAt?: string;
}

export const useUser = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userCookie = Cookies.get("user");
    if (userCookie) {
      try {
        // Cookie ko'pincha URL-encoded bo'ladi, shuning uchun decode qilib olamiz
        const decodedUser = decodeURIComponent(userCookie);
        setUser(JSON.parse(decodedUser));
      } catch (e) {
        console.error("User cookie error:", e);
      }
    }
    setLoading(false);
  }, []);

  const updateUser = (newData: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...newData };
    setUser(updatedUser);
    
    // Cookieni yangilash (7 kunga saqlash)
    Cookies.set("user", JSON.stringify(updatedUser), { expires: 7 });
  };

  return { user, setUser, updateUser, loading };
};