"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap } from "lucide-react";

interface XPFloatingItem {
  id: number;
  amount: number;
}

let nextId = 0;

export function useXPAnimation() {
  const [items, setItems] = useState<XPFloatingItem[]>([]);

  const trigger = useCallback((amount: number) => {
    const id = ++nextId;
    setItems((prev) => [...prev, { id, amount }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }, 1500);
  }, []);

  return { items, trigger };
}

export function XPAnimation({ items }: { items: XPFloatingItem[] }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 1, y: 0, x: 0, scale: 0.5 }}
            animate={{ opacity: 0, y: -120, x: 20, scale: 1.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute bottom-24 right-8 flex items-center gap-1 rounded-full bg-brand-500/20 px-3 py-1 text-lg font-bold text-brand-500 backdrop-blur-sm"
          >
            <Zap className="h-4 w-4" />
            +{item.amount} XP
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
