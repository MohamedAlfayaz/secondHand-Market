import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const floatingShapes = [
  { id: 1, color: "bg-pink-400", size: "w-16 h-16", top: "10%", left: "15%" },
  { id: 2, color: "bg-blue-300", size: "w-24 h-24", top: "50%", left: "70%" },
  { id: 3, color: "bg-purple-400", size: "w-20 h-20", top: "80%", left: "25%" },
  { id: 4, color: "bg-yellow-300", size: "w-12 h-12", top: "30%", left: "80%" },
];

const WelcomePage = () => {
  const navigate = useNavigate();

  const titleText = "SecondHand Market".split("");

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  };

  const letterVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  };

  return (
    <div className="relative flex flex-col items-center justify-center h-screen bg-gradient-to-br from-blue-500 to-purple-600 text-white text-center overflow-hidden">
      {/* Floating background shapes */}
      {floatingShapes.map((shape) => (
        <motion.div
          key={shape.id}
          className={`absolute rounded-full ${shape.color} ${shape.size} opacity-30 blur-xl`}
          style={{ top: shape.top, left: shape.left }}
          animate={{
            y: [0, -20, 0],
            x: [0, 15, 0],
            rotate: [0, 15, 0],
          }}
          transition={{
            duration: 6 + Math.random() * 3,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Main content */}
      <div className="relative z-10 p-6">
        {/* Step 1: "Welcome to" fades in together */}
        <motion.h1
          className="text-3xl font-bold mb-2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Welcome to
        </motion.h1>

        {/* Step 2: "SecondHand Market" letter by letter */}
        <motion.div
          className="flex justify-center text-4xl font-extrabold mb-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.8 }}
        >
          {titleText.map((char, index) => (
            <motion.span
              key={index}
              variants={letterVariants}
              className="text-yellow-300 drop-shadow-lg"
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          ))}
        </motion.div>

        {/* Subtitle */}
        <motion.p
          className="text-lg mb-8 max-w-md"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
        >
          A simple way to share posts, explore brands, and connect with others.
        </motion.p>

        {/* Button */}
        <motion.button
          onClick={() => navigate("/login")}
          className="bg-white text-blue-600 font-bold px-6 py-3 rounded-full shadow-lg hover:bg-gray-100 transition"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          transition={{ delay: 1.3, type: "spring", stiffness: 200 }}
        >
          Get Started
        </motion.button>
      </div>
    </div>
  );
};

export default WelcomePage;
