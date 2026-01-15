import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Smartphone, LogIn } from "lucide-react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";

const LoginPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      const result = await signInWithPopup(auth, googleProvider);
      const firebaseUser = result.user;

      if (!firebaseUser) {
        throw new Error("Firebase user not returned");
      }

      const token = await firebaseUser.getIdToken();

      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/auth/google`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Backend auth failed");

      localStorage.setItem("currentUser", JSON.stringify(data.user));
      navigate("/home");
    } catch (err) {
      console.error("GOOGLE LOGIN ERROR:", err);
      alert(err.message || "Google login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen w-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white relative">
      <motion.div
        className="bg-white/15 backdrop-blur-xl p-8 rounded-3xl shadow-2xl w-[90%] max-w-sm text-center"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex justify-center items-center mb-3">
          <Smartphone className="w-7 h-7 text-yellow-300 mr-2" />
          <h1 className="text-2xl font-bold">Sign In</h1>
        </div>

        <p className="text-sm text-gray-200 mb-6">
          Sign in securely with Google
        </p>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full bg-yellow-400 text-gray-900 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >

          <LogIn size={18} />
          {loading ? "Signing in..." : "Continue with Google"}
        </button>
      </motion.div>

      <motion.button
        onClick={() => navigate("/home")}
        className="absolute bottom-6 right-6 bg-white/20 p-3 rounded-full"
      >
        <ArrowRight size={22} />
      </motion.button>
    </div>
  );
};

export default LoginPage;
