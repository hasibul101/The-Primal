'use client';

import { motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
}

interface ProductCardProps {
  product: Product;
  index: number;
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const handleAcquire = () => {
    const message = `I want ${product.name}`;
    const whatsappUrl = `https://wa.me/+8801862618589?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group relative bg-[#0a0a0a] border border-gray-900 rounded-lg overflow-hidden hover:border-[#D4AF37]/30 transition-all duration-500"
    >
      <div className="aspect-square relative overflow-hidden bg-[#0f0f0f]">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600">
            <span className="font-serif text-sm">No Image</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>
      
      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-xl font-serif text-[#D4AF37] mb-2">{product.name}</h3>
          <p className="text-2xl font-serif text-[#D4AF37] mb-3">
            {product.price.toLocaleString('en-BD')} BDT
          </p>
          <p className="text-sm text-gray-400 font-sans leading-relaxed line-clamp-2">
            {product.description}
          </p>
        </div>
        
        <button
          onClick={handleAcquire}
          className="w-full py-3 bg-[#D4AF37] text-[#050505] font-serif font-semibold rounded-lg hover:bg-[#c9a030] transition-all duration-300 flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-[#D4AF37]/20"
        >
          <ShoppingBag size={18} />
          Acquire
        </button>
      </div>
    </motion.div>
  );
}

