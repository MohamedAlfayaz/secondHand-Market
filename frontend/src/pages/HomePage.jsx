import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, ChevronDown, Check, Search } from "lucide-react";
import PostCard from "../components/PostCard";

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [showLocationList, setShowLocationList] = useState(false);

  const dropdownRef = useRef(null);

  // ================= FETCH PRODUCTS =================
  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // ================= CLOSE LOCATION DROPDOWN =================
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowLocationList(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ================= UNIQUE FILTER VALUES =================
  const uniqueBrands = [...new Set(products.map(p => p.brand))];
  const uniqueLocations = [
    ...new Set(products.map(p => p.location).filter(Boolean)),
  ];

  // ================= FILTER LOGIC =================
  const filteredProducts = products.filter(p => {
    const matchesSearch =
      p.product_title?.toLowerCase().includes(search.toLowerCase()) ||
      p.brand?.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.toLowerCase().includes(search.toLowerCase());

    const matchesBrand = brandFilter ? p.brand === brandFilter : true;

    const matchesLocation = locationFilter
      ? p.location === locationFilter
      : true;

    return matchesSearch && matchesBrand && matchesLocation;
  });

  // ================= DELETE =================
  const handleDelete = async (id) => {
  try {
    const res = await fetch(
      `http://localhost:5000/api/products/${id}`,
      {
        method: "DELETE",
      }
    );

    if (!res.ok) {
      throw new Error("Delete failed");
    }

    // only remove from UI AFTER backend success
    setProducts((prev) => prev.filter((p) => p._id !== id));
  } catch (err) {
    console.error(err);
    alert("Delete failed in backend");
  }
};


  if (loading) {
    return <p className="p-10 text-center">Loading...</p>;
  }

  return (
    <div className="relative h-screen bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
      {/* ================= HEADER ================= */}
      <div className="fixed top-0 w-full z-30 bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg">
        <div className="flex items-center justify-between px-4 py-5">
          <h1 className="text-2xl font-bold">SecondHand Market</h1>

          {/* LOCATION FILTER */}
          {uniqueLocations.length > 0 && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowLocationList(p => !p)}
                className="flex items-center gap-2 z-20 bg-white/20 px-3 py-1.5 rounded-full text-sm"
              >
                <MapPin size={15} />
                {locationFilter || "All Locations"}
                <ChevronDown size={15} />
              </button>

              <AnimatePresence>
                {showLocationList && (
                  <motion.ul
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-40 z-50 bg-white text-black rounded-xl shadow-xl overflow-hidden"
                  >
                    <li
                      onClick={() => {
                        setLocationFilter("");
                        setShowLocationList(false);
                      }}
                      className="px-4 py-2  cursor-pointer hover:bg-indigo-50 flex justify-between"
                    >
                      All
                      {!locationFilter && <Check size={14} />}
                    </li>

                    {uniqueLocations.map(loc => (
                      <li
                        key={loc}
                        onClick={() => {
                          setLocationFilter(loc);
                          setShowLocationList(false);
                        }}
                        className="px-4 py-2  cursor-pointer hover:bg-indigo-50 flex justify-between"
                      >
                        {loc}
                        {locationFilter === loc && <Check size={14} />}
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* SEARCH */}
        <div className="relative px-4 pb-3">
          <Search className="absolute left-7 top-3.5 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search for items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white rounded-full text-gray-700"
          />
        </div>

        {/* BRAND FILTER */}
        <div className="px-4 pb-4 flex gap-2 overflow-x-auto">
          <button
            onClick={() => setBrandFilter("")}
            className={`px-3 py-1 rounded-full ${
              brandFilter === "" ? "bg-white text-indigo-600" : "bg-white/20"
            }`}
          >
            All
          </button>

          {uniqueBrands.map((brand) => (
            <button
              key={brand}
              onClick={() => setBrandFilter(brand)}
              className={`px-3 py-1 rounded-full ${
                brandFilter === brand
                  ? "bg-white text-indigo-600"
                  : "bg-white/20"
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      {/* ================= PRODUCTS ================= */}
      <div className="pt-60 px-3 overflow-y-auto h-screen">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredProducts.map(product => (
              <PostCard
                key={product._id}
                post={product}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-70">
            No items found
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
