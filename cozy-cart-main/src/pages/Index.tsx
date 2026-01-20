import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { productsAPI } from "@/lib/api";
import { Product } from "@/types";
import { motion, AnimatePresence } from "framer-motion";

const Index = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: products = [], isLoading, error } = useQuery({
    queryKey: ["products"],
    queryFn: productsAPI.getAll,
  });

  const categories = useMemo((): string[] => {
    const uniqueCategories: string[] = Array.from(
      new Set(products.map((p: Product) => p.category))
    );
    return ["All", ...uniqueCategories];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products;

    if (selectedCategory !== "All") {
      result = result.filter((product) => product.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)
      );
    }

    return result;
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-secondary py-20 md:py-32">
        <div className="container-custom text-center">
          <h1 className="font-display text-4xl md:text-6xl font-semibold text-foreground mb-6">
            Thoughtfully Crafted
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover our curated collection of handmade goods designed to bring
            warmth and character to your everyday life.
          </p>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-16 md:py-24">
        <div className="container-custom">
          {/* Search Bar */}
          <div className="max-w-md mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-full border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === category
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-muted"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Products Grid - ALWAYS RENDER */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 min-h-[300px]">
            <AnimatePresence>
              {/* Loading Skeleton */}
              {isLoading &&
                Array.from({ length: 8 }).map((_, i) => (
                  <motion.div
                    key={`skeleton-${i}`}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.3 }}
                    className="h-64 bg-gray-200 rounded-md animate-pulse"
                  />
                ))}

              {/* Error */}
              {!isLoading && error && (
                <motion.p
                  layout
                  className="col-span-full text-center text-destructive py-12"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  Failed to load products. Check backend API.
                </motion.p>
              )}

              {/* Products */}
              {!isLoading &&
                !error &&
                filteredProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.4 }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}

              {/* No products found */}
              {!isLoading &&
                !error &&
                filteredProducts.length === 0 && (
                  <motion.p
                    layout
                    className="col-span-full text-center text-muted-foreground py-12"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    No products found
                  </motion.p>
                )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
