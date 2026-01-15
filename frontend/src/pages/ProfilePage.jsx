import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Heart,
  MoreHorizontal,
  Image as ImageIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import PostCard from "../components/PostCard";
import PostCardSkeleton from "../components/PostCardSkeleton";

const API_BASE = "http://localhost:5000";

const ProfilePage = ({ currentUser, setCurrentUser }) => {
  const navigate = useNavigate();

  const [allPosts, setAllPosts] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [activeTab, setActiveTab] = useState("posts");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH POSTS ================= */
  useEffect(() => {
    fetch(`${API_BASE}/api/products`)
      .then((res) => res.json())
      .then((data) => {
        setAllPosts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  /* ================= FAVORITES ================= */
  useEffect(() => {
    const favIds = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(allPosts.filter((p) => favIds.includes(p._id)));
  }, [allPosts]);

  /* ================= MY POSTS (FIX HERE) ================= */
  const myPosts = allPosts.filter(
    (p) => String(p.userId) === String(currentUser?._id)
  );

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    await fetch(`${API_BASE}/api/products/${id}`, { method: "DELETE" });
    setAllPosts((prev) => prev.filter((p) => p._id !== id));
  };

  /* ================= LOGOUT ================= */
  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* ===== HEADER ===== */}
      <div className="bg-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-6 flex justify-between relative">
          <div className="flex items-center gap-4">
            <img
              src={currentUser?.image}
              className="w-20 h-20 rounded-full object-cover border"
              alt="Profile"
            />
            <div>
              <h2 className="text-lg font-semibold">{currentUser?.name}</h2>
              <p className="text-sm text-gray-500 flex items-center gap-1">
                <MapPin size={14} /> {currentUser?.location}
              </p>
            </div>
          </div>

          <button
            onClick={() => setMenuOpen((p) => !p)}
            className="p-2 rounded-full hover:bg-gray-100"
          >
            <MoreHorizontal />
          </button>

          {menuOpen && (
            <div className="absolute right-6 top-24 bg-white rounded-xl shadow w-36 z-50">
              <button
                onClick={() => navigate("/edit-profile")}
                className="w-full px-4 py-2 text-left hover:bg-gray-100"
              >
                Edit Profile
              </button>
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left text-red-500 hover:bg-red-50"
              >
                Logout
              </button>
            </div>
          )}
        </div>

        {/* ===== TABS ===== */}
        <div className="border-t">
          <div className="max-w-5xl mx-auto flex">
            {["posts", "favorites"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-sm font-medium ${
                  activeTab === tab
                    ? "border-b-2 border-black text-black"
                    : "text-gray-500"
                }`}
              >
                {tab === "posts" ? "My Posts" : "Favorites"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ===== CONTENT ===== */}
      <div className="max-w-5xl mx-auto px-4 mt-6">
        <AnimatePresence mode="popLayout">
          <motion.div
            layout
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
          >
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <PostCardSkeleton key={i} />
                ))
              : (activeTab === "posts" ? myPosts : favorites).map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onDelete={handleDelete}
                    showActions={activeTab === "posts"}
                  />
                ))}
          </motion.div>
        </AnimatePresence>

        {!loading && activeTab === "favorites" && favorites.length === 0 && (
          <div className="text-center text-gray-400 mt-20">
            <Heart size={40} className="mx-auto mb-3" />
            No favorites yet
          </div>
        )}

        {!loading && activeTab === "posts" && myPosts.length === 0 && (
          <div className="text-center text-gray-400 mt-20">
            <ImageIcon size={40} className="mx-auto mb-3" />
            No posts yet
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
