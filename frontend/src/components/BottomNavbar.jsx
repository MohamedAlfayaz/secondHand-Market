import React from "react";
import { Home, PlusCircle, User, MessageCircle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

const BottomNavbar = () => {
  const location = useLocation();

  const icons = [
    { path: "/home", icon: <Home size={24} />, label: "Home" },
    { path: "/add", icon: <PlusCircle size={28} />, label: "Add" },
    // { path: "/chat", icon: <MessageCircle size={24} />, label: "Chat" },
    { path: "/profile", icon: <User size={24} />, label: "Profile" },
  ];

  return (
    <div className="fixed bottom-2 left-1/2 transform -translate-x-1/2 z-50 w-[90%] max-w-md">
      <nav className="bg-white/80 backdrop-blur-md border border-gray-200 shadow-lg rounded-3xl flex justify-around items-center py-2">
        {icons.map(({ path, icon, label }) => {
          const isActive = location.pathname === path;

          return (
            <Link
              key={path}
              to={path}
              className="relative flex flex-col items-center justify-center group"
            >
              <motion.div
                initial={false}
                animate={{
                  scale: isActive ? 1.25 : 1,
                  y: isActive ? -6 : 0,
                }}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 20,
                }}
                className={`p-2 rounded-full transition-all duration-300 ${
                  isActive
                    ? "text-white bg-gradient-to-r from-blue-500 to-indigo-500 shadow-md"
                    : "text-gray-600 hover:text-blue-500"
                }`}
              >
                {icon}
              </motion.div>

              {/* Small active indicator */}
              {/* <motion.div
                layoutId="activeDot"
                initial={false}
                animate={{
                  opacity: isActive ? 1 : 0,
                  scale: isActive ? 1 : 0,
                }}
                transition={{ duration: 0.3 }}
                className="absolute bottom-0 w-1.5 h-1.5 rounded-full bg-blue-500 mt-1"
              /> */}

              {/* Optional text labels */}
              <span
                className={`text-xs mt-1 font-bold ${
                  isActive ? "text-blue-600" : "text-gray-500 group-hover:text-blue-500"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default BottomNavbar;
