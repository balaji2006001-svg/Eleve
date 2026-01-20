import { Product } from "@/context/CartContext";
import { useCart } from "@/context/CartContext";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <div className="bg-secondary rounded-lg overflow-hidden shadow hover:shadow-lg transition-shadow">
      <div className="aspect-square bg-muted">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            No Image
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-2">
        <h3 className="font-medium text-foreground">{product.name}</h3>
        <p className="text-muted-foreground text-sm">{product.category}</p>
        <p className="font-semibold text-foreground">${product.price.toFixed(2)}</p>

        {product.stock > 0 ? (
          <button
            onClick={handleAddToCart}
            className="btn-primary flex items-center justify-center gap-2 mt-2"
          >
            <ShoppingBag className="w-4 h-4" />
            Add to Cart
          </button>
        ) : (
          <span className="text-sm text-red-500 mt-2">Out of stock</span>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
