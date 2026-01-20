import React, { useEffect, useState } from "react";

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  category: string;
  image_url: string | null;
  stock: number;
  rating?: string;
  reviews?: number;
  is_active?: number;
}

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/products");
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        setProducts(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) return <p>Loading products...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className="product-grid">
      {products.map((product) => (
        <div key={product.id} className="product-card">
          <img
            src={product.image_url || "https://via.placeholder.com/150"}
            alt={product.name}
            className="product-image"
          />
          <h3>{product.name}</h3>
          <p>{product.category}</p>
          <p>${product.price}</p>
          {product.stock > 0 ? null : (
            <p className="out-of-stock">Out of Stock</p>
          )}
        </div>
      ))}
    </div>
  );
};

export default Products;
