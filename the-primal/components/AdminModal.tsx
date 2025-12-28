'use client';

import { useState, useRef, useEffect } from 'react';
import { X, Upload, Trash2, Plus, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { ref, push, remove, onValue } from 'firebase/database';
import { database } from '@/lib/firebase';
import { motion, AnimatePresence } from 'framer-motion';

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
}

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminModal({ isOpen, onClose }: AdminModalProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    image: '',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load products from Firebase
  useEffect(() => {
    if (isOpen) {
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
    }
  }, [isOpen]);

  const handleFileUpload = (file: File) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    // Use FileReader to convert file to Base64
    const reader = new FileReader();
    
    reader.onloadstart = () => {
      setUploadProgress(10);
    };

    reader.onprogress = (e) => {
      if (e.lengthComputable) {
        const progress = (e.loaded / e.total) * 100;
        setUploadProgress(Math.min(90, Math.round(progress)));
      }
    };

    reader.onload = () => {
      // reader.result contains the Base64 string
      const base64String = reader.result as string;
      setUploadProgress(100);
      setFormData((prev) => ({ ...prev, image: base64String }));
      setUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    };

    reader.onerror = () => {
      console.error('Error reading file');
      alert('Failed to read image file. Please try again.');
      setUploadProgress(0);
      setUploading(false);
    };

    // Read file as Data URL (Base64)
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, image: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.image) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const productsRef = ref(database, 'products');
      await push(productsRef, {
        name: formData.name,
        price: parseFloat(formData.price),
        description: formData.description,
        image: formData.image,
      });

      setFormData({ name: '', price: '', description: '', image: '' });
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const productRef = ref(database, `products/${id}`);
      await remove(productRef);
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product');
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#0a0a0a] border border-[#D4AF37]/20 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        >
          <div className="sticky top-0 bg-[#0a0a0a] border-b border-gray-900 p-6 flex items-center justify-between">
            <h2 className="text-2xl font-serif text-[#D4AF37]">Admin Panel</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-[#D4AF37] transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="p-6 space-y-8">
            {/* Add Product Form */}
            <div className="border border-gray-900 rounded-lg p-6">
              <h3 className="text-xl font-serif text-[#D4AF37] mb-4 flex items-center gap-2">
                <Plus size={20} />
                Add New Product
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-sans text-gray-400 mb-2">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full px-4 py-2 bg-[#050505] border border-gray-800 rounded-lg text-white font-sans focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-sans text-gray-400 mb-2">
                    Price (BDT)
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2 bg-[#050505] border border-gray-800 rounded-lg text-white font-sans focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-sans text-gray-400 mb-2">
                    Description (Secret Note)
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 bg-[#050505] border border-gray-800 rounded-lg text-white font-sans focus:outline-none focus:border-[#D4AF37] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-sans text-gray-400 mb-2">
                    Product Image
                  </label>
                  
                  {formData.image ? (
                    <div className="space-y-3">
                      <div className="relative w-full h-64 bg-[#050505] border border-gray-800 rounded-lg overflow-hidden">
                        <img
                          src={formData.image}
                          alt="Product preview"
                          className="w-full h-full object-contain"
                        />
                        <div className="absolute top-2 right-2 flex gap-2">
                          <motion.button
                            type="button"
                            onClick={handleRemoveImage}
                            className="p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-full transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <X size={16} />
                          </motion.button>
                        </div>
                        <div className="absolute bottom-2 left-2 right-2">
                          <div className="bg-[#050505]/90 backdrop-blur-sm rounded-lg p-2 flex items-center gap-2 text-green-400 text-sm font-sans">
                            <CheckCircle2 size={16} />
                            Image ready
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full px-4 py-2 bg-[#050505] border border-gray-800 rounded-lg text-white font-sans hover:border-[#D4AF37] transition-colors flex items-center justify-center gap-2"
                      >
                        <Upload size={18} />
                        Replace Image
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(file);
                        }}
                        className="hidden"
                        id="image-upload"
                      />
                      <label
                        htmlFor="image-upload"
                        className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-800 rounded-lg cursor-pointer hover:border-[#D4AF37] transition-colors bg-[#050505] group"
                      >
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          {uploading ? (
                            <>
                              <div className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin mb-3" />
                              <p className="mb-2 text-sm font-sans text-gray-400">
                                Uploading... {uploadProgress > 0 && `${uploadProgress}%`}
                              </p>
                            </>
                          ) : (
                            <>
                              <ImageIcon className="w-10 h-10 mb-3 text-gray-400 group-hover:text-[#D4AF37] transition-colors" />
                              <p className="mb-2 text-sm font-sans text-gray-400">
                                <span className="font-semibold text-[#D4AF37]">Click to upload</span> or drag and drop
                              </p>
                              <p className="text-xs font-sans text-gray-500">
                                PNG, JPG, WEBP (MAX. 5MB)
                              </p>
                            </>
                          )}
                        </div>
                      </label>
                      {uploading && uploadProgress > 0 && (
                        <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden">
                          <motion.div
                            className="h-full bg-[#D4AF37]"
                            initial={{ width: 0 }}
                            animate={{ width: `${uploadProgress}%` }}
                            transition={{ duration: 0.3 }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || uploading}
                  className="w-full py-3 bg-[#D4AF37] text-[#050505] font-serif font-semibold rounded-lg hover:bg-[#c9a030] transition-colors disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Product'}
                </button>
              </form>
            </div>

            {/* Products List */}
            <div>
              <h3 className="text-xl font-serif text-[#D4AF37] mb-4">Existing Products</h3>
              <div className="space-y-3">
                {products.length === 0 ? (
                  <p className="text-gray-500 font-sans text-center py-8">No products yet</p>
                ) : (
                  products.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-4 bg-[#050505] border border-gray-900 rounded-lg"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gray-800 rounded flex items-center justify-center">
                            <ImageIcon size={24} className="text-gray-600" />
                          </div>
                        )}
                        <div>
                          <h4 className="font-serif text-[#D4AF37]">{product.name}</h4>
                          <p className="text-sm text-gray-400 font-sans">
                            {product.price.toLocaleString('en-BD')} BDT
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="p-2 text-red-400 hover:text-red-300 transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

