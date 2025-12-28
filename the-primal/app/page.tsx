'use client';

import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { database } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import { Settings } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import AdminModal from '@/components/AdminModal';

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const productsRef = ref(database, 'products');
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const productsList = Object.entries(data).map(([id, product]: [string, any]) => ({
          id,
          ...product,
        }));
        setProducts(productsList);
      } else {
        setProducts([]);
      }
    });

    return () => unsubscribe();
  }, []);

  const scrollToCollection = () => {
    const collectionSection = document.getElementById('collection');
    collectionSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-gray-300">
      {/* Admin Panel Button */}
      {user && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-8 right-8 z-40 p-4 bg-[#D4AF37] text-[#050505] rounded-full shadow-lg hover:bg-[#c9a030] transition-all duration-300 flex items-center gap-2 font-serif font-semibold"
          onClick={() => setIsAdminModalOpen(true)}
        >
          <Settings size={20} />
          Admin Panel
        </motion.button>
      )}

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050505] to-[#050505]" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-center z-10 max-w-4xl mx-auto"
        >
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-6xl md:text-8xl font-serif text-[#D4AF37] mb-6 leading-tight"
          >
            The Primal.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-2xl md:text-3xl font-serif text-[#D4AF37]/80 mb-12 font-light italic"
          >
            Desire Bottled.
          </motion.p>
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6 }}
            onClick={scrollToCollection}
            className="px-12 py-4 bg-[#D4AF37] text-[#050505] font-serif font-semibold text-lg rounded-lg hover:bg-[#c9a030] transition-all duration-300 hover:shadow-lg hover:shadow-[#D4AF37]/30"
          >
            View Collection
          </motion.button>
        </motion.div>
      </section>

      {/* Collection Section */}
      <section id="collection" className="py-24 px-4 md:px-8 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-7xl mx-auto"
        >
          <h2 className="text-4xl md:text-5xl font-serif text-[#D4AF37] text-center mb-4">
            The Collection
          </h2>
          <p className="text-gray-400 font-sans text-center mb-16 max-w-2xl mx-auto">
            Each fragrance tells a story. Each bottle holds a secret.
          </p>

          {products.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-gray-500 font-sans text-lg">
                No products available yet.
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-900">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 text-center">
          <p className="text-gray-500 font-sans text-sm">
            © {new Date().getFullYear()} The Primal. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Admin Modal */}
      <AdminModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
      />
    </div>
  );
}
