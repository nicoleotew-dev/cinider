import { useState, useEffect } from "react";

const STORAGE_KEY = "user_profile";

export function getUser() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveUser(profile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event("user-updated"));
}

export function logoutUser() {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("user-updated"));
}

export function useUser() {
  const [user, setUser] = useState(getUser);

  useEffect(() => {
    const refresh = () => setUser(getUser());
    window.addEventListener("user-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("user-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return user;
}