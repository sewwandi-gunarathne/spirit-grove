"use client";

import { motion } from "framer-motion";
import { Weather } from "@/types";

interface WeatherEffectProps {
  weather: Weather;
}

export default function WeatherEffect({ weather }: WeatherEffectProps) {
  if (weather === "rain") {
    return (
      <div className="fixed inset-0 pointer-events-none z-20">
        {[...Array(150)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-0.5 h-3 bg-blue-300/50 rounded-full"
            initial={{
              x: `${Math.random() * 100}%`,
              y: "-5%",
            }}
            animate={{
              y: "110vh",
            }}
            transition={{
              duration: 0.5 + Math.random() * 0.5,
              repeat: Infinity,
              delay: Math.random() * 2,
              ease: "linear",
            }}
          />
        ))}

        {/* Rain puddles effect */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-blue-400/20 backdrop-blur-sm" />

        {/* Rain sound indicator */}
        <div className="absolute bottom-4 right-4 bg-black/30 backdrop-blur-md rounded-full px-3 py-1 text-white text-xs">
          🌧️ Rainy day... water spirits are happy
        </div>
      </div>
    );
  }

  if (weather === "storm") {
    return (
      <div className="fixed inset-0 pointer-events-none z-20">
        {/* Heavy rain */}
        {[...Array(300)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-5 bg-blue-400/60 rounded-full"
            initial={{
              x: `${Math.random() * 100}%`,
              y: "-5%",
            }}
            animate={{
              y: "110vh",
            }}
            transition={{
              duration: 0.3 + Math.random() * 0.3,
              repeat: Infinity,
              delay: Math.random() * 2,
              ease: "linear",
            }}
          />
        ))}

        {/* Lightning flashes */}
        <motion.div
          className="absolute inset-0 bg-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.8, 0] }}
          transition={{
            duration: 0.1,
            repeat: Infinity,
            repeatDelay: Math.random() * 5 + 3,
          }}
        />

        <div className="absolute bottom-4 right-4 bg-black/30 backdrop-blur-md rounded-full px-3 py-1 text-white text-xs">
          ⛈️ Storm brewing... brave spirits only
        </div>
      </div>
    );
  }

  if (weather === "fog") {
    return (
      <div className="fixed inset-0 pointer-events-none z-20">
        <motion.div
          className="absolute inset-0 bg-white/40 backdrop-blur-sm"
          animate={{
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Moving fog clouds */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute bg-white/40 rounded-full blur-3xl"
            style={{
              width: `${200 + Math.random() * 200}px`,
              height: `${100 + Math.random() * 100}px`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              x: ["110vw", "-20%"],
            }}
            transition={{
              duration: 60 + Math.random() * 30,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}

        <div className="absolute bottom-4 right-4 bg-black/30 backdrop-blur-md rounded-full px-3 py-1 text-white text-xs">
          🌫️ Mysterious fog... hidden spirits await
        </div>
      </div>
    );
  }

  if (weather === "fullMoon") {
    return (
      <div className="fixed inset-0 pointer-events-none z-20">
        {/* Moon glow */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-400/30 rounded-full blur-3xl animate-pulse" />

        {/* Silver overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-500/10 to-transparent" />

        {/* Stars */}
        {[...Array(100)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 50}%`,
            }}
            animate={{
              opacity: [0.3, 1, 0.3],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 2 + Math.random() * 2,
              repeat: Infinity,
            }}
          />
        ))}

        <div className="absolute bottom-4 right-4 bg-black/30 backdrop-blur-md rounded-full px-3 py-1 text-white text-xs">
          🌕 Full Moon... rare spirits emerge
        </div>
      </div>
    );
  }

  // Default: clear / sunny
  return (
    <div className="fixed inset-0 pointer-events-none z-20">
      {/* Sunny effects */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-yellow-400/20 to-transparent" />

      {/* Floating particles (dust/pollen) */}
      {[...Array(50)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-yellow-300/50 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, (Math.random() - 0.5) * 200],
            x: [0, (Math.random() - 0.5) * 100],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 5 + Math.random() * 5,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        />
      ))}

      <div className="absolute bottom-4 right-4 bg-black/30 backdrop-blur-md rounded-full px-3 py-1 text-white text-xs">
        ☀️ Beautiful day... spirits are active
      </div>
    </div>
  );
}
