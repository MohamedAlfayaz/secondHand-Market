import { useEffect, useState } from "react";
import {
  X,
  Save,
  Image as ImageIcon,
  Trash2,
  Plus,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5000";

export default function EditPostPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [editData, setEditData] = useState(null);

  /* ================= FETCH POST ================= */
  useEffect(() => {
    fetch(`${API_BASE}/api/products/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setEditData({
          _id: data._id,
          product_title: data.product_title || "",
          brand: data.brand || "",
          price: data.price || "",
          description: data.description || "",
          images: Array.isArray(data.images) ? data.images : [],
        });
        setLoading(false);
      })
      .catch(() => {
        alert("Post not found");
        navigate(-1);
      });
  }, [id, navigate]);

  /* ================= IMAGE ADD ================= */
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (editData.images.length + files.length > 5) {
      alert("Max 5 images only");
      return;
    }

    Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(file);
          })
      )
    ).then((newImgs) =>
      setEditData((p) => ({ ...p, images: [...p.images, ...newImgs] }))
    );
  };

  /* ================= IMAGE REMOVE ================= */
  const removeImage = (i) => {
    setEditData((p) => ({
      ...p,
      images: p.images.filter((_, idx) => idx !== i),
    }));
  };

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!editData.images.length) {
      alert("At least one image required");
      return;
    }

    await fetch(`${API_BASE}/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editData),
    });

    navigate("/profile");
  };

  if (loading || !editData)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Loading…
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">✏️ Edit Post</h2>
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-6">
          {/* IMAGES */}
          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">
              Images (max 5)
            </p>

            {editData.images.length ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                {editData.images.map((img, i) => (
                  <div
                    key={i}
                    className="relative group rounded-xl overflow-hidden border"
                  >
                    <img
                      src={img.startsWith("http") ? img : `${API_BASE}${img}`}
                      className="h-32 w-full object-cover"
                      alt=""
                    />
                    <button
                      onClick={() => removeImage(i)}
                      className="absolute top-2 right-2 bg-white/90 backdrop-blur p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                    >
                      <Trash2 size={14} className="text-red-500" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center rounded-xl border border-dashed text-gray-400">
                <ImageIcon size={40} />
              </div>
            )}

            <label className="inline-flex items-center gap-2 mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer text-sm font-medium">
              <Plus size={16} />
              Add Images
              <input
                type="file"
                hidden
                multiple
                accept="image/*"
                onChange={handleImageChange}
              />
            </label>
          </div>

          {/* FIELDS */}
          <div className="grid sm:grid-cols-2 gap-2">
            <div>
              <label className="text-sm font-medium text-gray-600">
                Title
              </label>
              <input
                value={editData.product_title}
                onChange={(e) =>
                  setEditData((p) => ({
                    ...p,
                    product_title: e.target.value,
                  }))
                }
                className="w-full mt-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-200"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">
                Brand
              </label>
              <input
                value={editData.brand}
                onChange={(e) =>
                  setEditData((p) => ({ ...p, brand: e.target.value }))
                }
                className="w-full mt-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-200"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">
                Price (₹)
              </label>
              <input
                type="number"
                value={editData.price}
                onChange={(e) =>
                  setEditData((p) => ({ ...p, price: e.target.value }))
                }
                className="w-full mt-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-200"
              />
            </div>
          </div>

          <div className="mt-4 flex items-start gap-4">
            {/* LEFT SIDE */}
            <div className="flex-1 flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-600">
                Description
              </label>

              <textarea
                rows="4"
                value={editData.description}
                onChange={(e) =>
                  setEditData((p) => ({
                    ...p,
                    description: e.target.value,
                  }))
                }
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-200 resize-none"
              />
            </div>

            {/* RIGHT SIDE */}
            <div className="flex flex-col gap-3 pt-6">
              <button
                onClick={() => navigate(-1)}
                className="px-4 py-2 rounded-lg bg-white border hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-2"
              >
                <Save size={18} />
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
