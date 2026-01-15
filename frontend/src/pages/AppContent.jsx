import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

import BottomNavbar from "../components/BottomNavbar";
import HomePage from "./HomePage";
import AddPostPage from "./AddPostPage";
import ProfilePage from "./ProfilePage";
import PostDetailsPage from "../components/PostDetailsPage";
import ChatPage from "../components/ChatPage";
import WelcomePage from "./WelcomePage";
import LoginPage from "./LoginPage";
import EditPostPage from "../components/EditPostPage";
import ChatsAll from "./ChatsAll";

import { connectSocket, disconnectSocket } from "../socket.io";

/* ================= LOAD USER FROM CACHE (NOT TRUTH) ================= */
const loadUser = () => {
  try {
    const saved = localStorage.getItem("currentUser");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

function AppContent() {
  const location = useLocation();

  const [currentUser, setCurrentUser] = useState(loadUser);
  const [checkingAuth, setCheckingAuth] = useState(true);

  /* ================= FIREBASE AUTH SOURCE OF TRUTH ================= */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const token = await user.getIdToken();

          const res = await fetch(
            `${import.meta.env.VITE_BACKEND_URL}/api/auth/google`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token }),
            }
          );

          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Auth failed");

          localStorage.setItem("currentUser", JSON.stringify(data.user));
          setCurrentUser(data.user);
        } catch (err) {
          console.error("AUTH STATE ERROR:", err);
          localStorage.removeItem("currentUser");
          setCurrentUser(null);
        }
      } else {
        localStorage.removeItem("currentUser");
        setCurrentUser(null);
      }

      setCheckingAuth(false);
    });

    return () => unsub();
  }, []);

  /* ================= SOCKET LIFECYCLE ================= */
  useEffect(() => {
    if (currentUser) {
      connectSocket(currentUser);
    } else {
      disconnectSocket();
    }
  }, [currentUser]);

  /* ================= NAVBAR VISIBILITY ================= */
  const hideNavbar =
    location.pathname === "/" ||
    location.pathname === "/login" ||
    location.pathname.startsWith("/chat/");

  /* ================= AUTH GUARD ================= */
  const RequireAuth = ({ children }) => {
    if (checkingAuth) {
      return (
        <div className="h-screen flex items-center justify-center text-gray-500">
          Checking authentication...
        </div>
      );
    }

    if (!currentUser) {
      return <Navigate to="/login" replace />;
    }

    return children;
  };

  return (
    <div className="min-h-screen w-screen bg-gray-50">
      <Routes>
        {/* ===== PUBLIC ===== */}
        <Route path="/" element={<WelcomePage />} />

        <Route
          path="/login"
          element={
            currentUser ? (
              <Navigate to="/home" replace />
            ) : (
              <LoginPage />
            )
          }
        />

        {/* ===== PROTECTED ===== */}
        <Route
          path="/home"
          element={
            <RequireAuth>
              <HomePage currentUser={currentUser} />
            </RequireAuth>
          }
        />

        <Route
          path="/add"
          element={
            <RequireAuth>
              <AddPostPage currentUser={currentUser} />
            </RequireAuth>
          }
        />

        <Route
          path="/profile"
          element={
            <RequireAuth>
              <ProfilePage
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
              />
            </RequireAuth>
          }
        />

        <Route
          path="/post/:id"
          element={
            <RequireAuth>
              <PostDetailsPage currentUser={currentUser} />
            </RequireAuth>
          }
        />

        <Route
          path="/edit/:id"
          element={
            <RequireAuth>
              <EditPostPage currentUser={currentUser} />
            </RequireAuth>
          }
        />

        {/* ===== CHAT ===== */}
        <Route
          path="/chat"
          element={
            <RequireAuth>
              <ChatsAll currentUser={currentUser} />
            </RequireAuth>
          }
        />

        <Route
          path="/chat/:id"
          element={
            <RequireAuth>
              <ChatPage currentUser={currentUser} />
            </RequireAuth>
          }
        />
      </Routes>

      {!hideNavbar && <BottomNavbar />}
    </div>
  );
}

export default AppContent;
