import { useState, useRef, useEffect } from "react";
import {
  MoreHorizontal,
  Trash2,
  Edit2,
  Tag,
  Image as ImageIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5000";

const PostCard = ({ post, onDelete, showActions = false }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const firstImage =
    Array.isArray(post.images) && post.images.length > 0
      ? `${API_BASE}${post.images[0]}`
      : null;

  const extraImages =
    Array.isArray(post.images) && post.images.length > 1
      ? post.images.length - 1
      : 0;

  return (
    <motion.article
      layout
      layoutId={post._id}
      className="relative bg-white rounded-xl shadow-xl hover:shadow-lg transition overflow-hidden"
    >
      {/* IMAGE */}
      <div className="relative h-44 bg-gray-100">
        {firstImage ? (
          <img
            src={firstImage}
            alt={post.product_title}
            onClick={() => navigate(`/post/${post._id}`)}
            className="w-full h-full object-cover cursor-pointer"
          />
        ) : (
          <div className="h-full flex items-center justify-center text-gray-400">
            <ImageIcon size={20} />
          </div>
        )}

        {extraImages > 0 && (
          <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
            +{extraImages}
          </div>
        )}

        {/* PRICE */}
        <div className="absolute left-3 top-3 bg-indigo-600 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
          <Tag size={14} />
          ₹{post.price.toLocaleString("en-IN")}
        </div>

        {/* ACTION MENU */}
        {showActions && (
          <div className="absolute top-3 right-3" ref={menuRef}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((p) => !p);
              }}
              className="p-1.5 rounded-full bg-white/90 shadow"
            >
              <MoreHorizontal size={18} />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute right-0 mt-2 w-36 bg-white rounded-xl shadow overflow-hidden z-20"
                >
                  <button
                    onClick={() => navigate(`/edit/${post._id}`)}
                    className="flex items-center gap-2 px-4 py-2 w-full hover:bg-gray-100"
                  >
                    <Edit2 size={14} /> Edit
                  </button>
                  <button
                    onClick={() => onDelete(post._id)}
                    className="flex items-center gap-2 px-4 py-2 w-full text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="p-3">
        <h3
          onClick={() => navigate(`/post/${post._id}`)}
          className="text-sm font-semibold truncate cursor-pointer hover:text-indigo-600"
        >
          {post.product_title}
        </h3>
        <p className="text-xs text-gray-400 truncate">{post.brand}</p>
      </div>
    </motion.article>
  );
};

export default PostCard;
