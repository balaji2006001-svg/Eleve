import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { productsAPI } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import { useState, useEffect } from "react";
import { Product } from "@/types";

const ProductDetail = () => {
  const { id } = useParams();
  const productId = Number(id);

  if (isNaN(productId)) {
    throw new Error("Invalid product id");
  }

  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading, error } = useQuery<Product>({
    queryKey: ["product", id],
    queryFn: () => productsAPI.getById(id!),
    enabled: !!id,
  });

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  if (isLoading) {
    return (
      <div className="container-custom py-20 text-center">
        <p className="text-muted-foreground">Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container-custom py-20 text-center">
        <h1 className="font-display text-2xl mb-4">Product not found</h1>
        <p className="text-muted-foreground mb-4">
          Make sure your backend is running on localhost:5000
        </p>
        <Link to="/" className="text-primary hover:underline">
          Return to shop
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart({
        ...product,
        id: Number(product.id),
        image_url: product.image_url,
        stock: product.stock,
      });
    }
  };

  return (
    <div className="container-custom py-8 md:py-16">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to shop
      </Link>

      <div className="grid md:grid-cols-2 gap-8 md:gap-16">
        <div className="aspect-square rounded-lg overflow-hidden bg-muted">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-sm text-muted-foreground uppercase mb-2">
            {product.category}
          </p>

          <h1 className="font-display text-3xl font-semibold mb-4">
            {product.name}
          </h1>

          <p className="text-2xl font-medium mb-6">
            ${product.price.toFixed(2)}
          </p>

          <p className="text-muted-foreground mb-8">
            {product.description}
          </p>

          {product.stock > 0 ? (
            <>
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm font-medium">Quantity</span>

                <div className="flex items-center border rounded-md">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 hover:bg-muted"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <span className="px-4 py-2 min-w-[3rem] text-center">
                    {quantity}
                  </span>

                  <button
                    onClick={() =>
                      setQuantity(Math.min(product.stock, quantity + 1))
                    }
                    className="p-3 hover:bg-muted"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                className="btn-primary flex items-center gap-2"
              >
                <ShoppingBag className="w-5 h-5" />
                Add to Cart
              </button>
            </>
          ) : (
            <div className="bg-muted px-6 py-4 rounded-md text-center">
              Currently out of stock
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
