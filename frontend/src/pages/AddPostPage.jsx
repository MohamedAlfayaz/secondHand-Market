import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Loader2,
  LocateFixed,
  X,
  CheckCircle2,
} from "lucide-react";
import confetti from "canvas-confetti";

const AddPostPage = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [images, setImages] = useState([]);
  const [isPosting, setIsPosting] = useState(false);
  const [detecting, setDetecting] = useState(false);

  /* ===== IMAGE SELECT ===== */
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 5) {
      alert("Maximum 5 images allowed");
      return;
    }
    setImages((prev) => [...prev, ...files]);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  /* ===== LOCATION ===== */
  const detectLocation = () => {
    if (!navigator.geolocation) return;

    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${coords.latitude}&lon=${coords.longitude}&format=json`
          );
          const data = await res.json();
          setLocation(
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            data.display_name
          );
        } catch (err) {
          console.error(err);
        } finally {
          setDetecting(false);
        }
      },
      () => setDetecting(false)
    );
  };

  /* ===== POST ===== */
  const handlePost = async () => {
    if (!title || !price || images.length === 0) {
      alert("Title, price and at least one image required");
      return;
    }

    setIsPosting(true);

    const formData = new FormData();
    formData.append("product_title", title);
    formData.append("brand", brand);
    formData.append("price", price);
    formData.append("description", description);
    formData.append("location", location);
    images.forEach((img) => formData.append("images", img));

    try {
      const res = await fetch("http://localhost:5000/api/products", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      setStep(3);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsPosting(false);
    }
  };

  /* ===== SUCCESS ===== */
  useEffect(() => {
    if (step === 3) {
      confetti({ particleCount: 120, spread: 80 });
      setTimeout(() => navigate("/home"), 2000);
    }
  }, [step, navigate]);

  return (
    <div className="min-h-screen bg-gray-100 px-4 pt-10 pb-28">
      {/* STEP INDICATOR */}
      <div className="flex justify-center gap-2 mb-6">
        {[1, 2].map((n) => (
          <div
            key={n}
            className={`w-8 h-1 rounded-full ${step >= n ? "bg-blue-600" : "bg-gray-300"
              }`}
          />
        ))}
      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <div className="bg-white max-w-md mx-auto p-6 rounded-2xl shadow-lg space-y-4">
          <h2 className="text-xl font-semibold">Product Details</h2>

          <input
            placeholder="Product title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              placeholder="Brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="border rounded-xl px-4 py-3"
            />
            <input
              type="number"
              placeholder="₹ Price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="border rounded-xl px-4 py-3"
            />
          </div>

          <textarea
            placeholder="Describe your product..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded-xl px-4 py-3 min-h-[90px]"
          />

          <div className="flex gap-2">
            <input
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="flex-1 border rounded-xl px-4 py-3"
            />
            <button
              onClick={detectLocation}
              className="bg-blue-600 text-white px-4 rounded-xl flex items-center justify-center"
            >
              {detecting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <LocateFixed />
              )}
            </button>
          </div>

          <button
            onClick={() => setStep(2)}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2"
          >
            Continue <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="bg-white max-w-md mx-auto p-6 rounded-2xl shadow-lg space-y-4">
          <h2 className="text-xl font-semibold">Add Photos</h2>

          <label className="border-2 border-dashed rounded-2xl p-6 flex flex-col items-center cursor-pointer hover:border-blue-500">
            <span className="text-gray-500">
              Tap to add photos (max 5)
            </span>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>

          <div className="grid grid-cols-3 gap-3">
            {images.map((img, i) => (
              <div key={i} className="relative">
                <img
                  src={URL.createObjectURL(img)}
                  alt=""
                  className="w-full h-24 object-cover rounded-xl"
                />
                <button
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STICKY POST BUTTON */}
      {step === 2 && (
        <button
          onClick={handlePost}
          disabled={isPosting}
          className="fixed my-10 left-1/2 -translate-x-1/2 bg-green-600 text-white py-4 px-10 rounded-2xl font-semibold shadow-lg"
        >
          {isPosting ? "Posting..." : "Publish Post"}
        </button>

      )}

      {/* SUCCESS */}
      {step === 3 && (
        <div className="flex flex-col items-center justify-center min-h-screen bg-white">
          <CheckCircle2 className="text-green-500 w-20 h-20" />
          <h2 className="text-2xl font-bold mt-4">
            Posted Successfully
          </h2>
          <p className="text-gray-500 mt-1">
            Redirecting to home…
          </p>
        </div>
      )}
    </div>
  );
};

export default AddPostPage;
