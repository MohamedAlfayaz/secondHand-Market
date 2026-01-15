import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  MapPin,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Phone,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_BASE = "http://localhost:5000";

const PostDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, checkingAuth } = useAuth();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [mapUrl, setMapUrl] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  /* ===== FETCH POST ===== */
  useEffect(() => {
    fetch(`${API_BASE}/api/products/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setPost(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  /* ===== FAVORITES ===== */
  useEffect(() => {
    if (!post) return;
    const favIds = JSON.parse(localStorage.getItem("favorites")) || [];
    setIsFavorite(favIds.includes(post._id));
  }, [post]);

  const toggleFavorite = () => {
    const favIds = JSON.parse(localStorage.getItem("favorites")) || [];
    const updated = isFavorite
      ? favIds.filter((pid) => pid !== post._id)
      : [...favIds, post._id];

    localStorage.setItem("favorites", JSON.stringify(updated));
    setIsFavorite(!isFavorite);
  };

  /* ===== MAP ===== */
  useEffect(() => {
    if (!post?.location) return;
    const q = encodeURIComponent(post.location);
    setMapUrl(`https://www.google.com/maps?q=${q}&output=embed`);
  }, [post]);

  const images = Array.isArray(post?.images) ? post.images : [];

  if (loading || checkingAuth)
    return <div className="p-10 text-center">Loading...</div>;

  if (!post)
    return <div className="p-10 text-center">Post not found</div>;

  return (
    <div className="min-h-screen bg-white pb-10">
      {/* HEADER */}
      <div className="sticky top-0 z-20 bg-white shadow-sm p-3 flex items-center gap-2">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full hover:bg-gray-100"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-bold">Post Details</h1>
      </div>

      {/* IMAGES */}
      <div className="relative overflow-hidden">
        {images.length > 0 ? (
          <>
            <img
              src={`${API_BASE}${images[currentImageIndex]}`}
              className="w-full h-80 object-cover"
              alt="Post"
            />

            {images.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setCurrentImageIndex(
                      (i) => (i - 1 + images.length) % images.length
                    )
                  }
                  className="absolute left-3 top-1/2 bg-white/70 p-2 rounded-full"
                >
                  <ChevronLeft size={22} />
                </button>

                <button
                  onClick={() =>
                    setCurrentImageIndex((i) => (i + 1) % images.length)
                  }
                  className="absolute right-3 top-1/2 bg-white/70 p-2 rounded-full"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            <div className="absolute top-3 right-3">
              <button
                onClick={toggleFavorite}
                className={`p-2 rounded-full ${
                  isFavorite ? "bg-red-500 text-white" : "bg-white"
                }`}
              >
                <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
              </button>
            </div>
          </>
        ) : (
          <div className="h-80 flex items-center justify-center text-gray-400">
            No Image
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="px-4 mt-4 space-y-4">
        <h2 className="text-2xl font-bold">{post.product_title}</h2>
        <p className="text-gray-500">{post.brand}</p>

        <div className="flex items-center gap-2">
          <MapPin size={18} />
          <span>{post.location || "Location not available"}</span>
        </div>

        {/* CHAT / CALL */}
        <div className="flex gap-3">
          {/* <button
            disabled={!currentUser}
            onClick={() => {
              const chatId = `${currentUser._id}_${post._id}`;
              navigate(`/chat/${chatId}`);
            }}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 ${
              currentUser
                ? "bg-blue-600 text-white"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            <MessageCircle size={18} /> Chat
          </button> */}

          <button
            onClick={() => window.open(`tel:${post.phone || ""}`)}
            className="flex-1 bg-green-600 text-white py-2 rounded-xl flex items-center justify-center gap-2"
          >
            <Phone size={18} /> Call
          </button>
        </div>

        <p>{post.description}</p>

        {mapUrl && (
          <iframe
            src={mapUrl}
            title="map"
            className="w-full h-52 rounded-lg"
          />
        )}
      </div>
    </div>
  );
};

export default PostDetailsPage;
