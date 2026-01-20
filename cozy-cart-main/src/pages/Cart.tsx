import { Link } from "react-router-dom";
import { Minus, Plus, Trash } from "lucide-react";
import { useCart } from "@/context/CartContext";

const Cart = () => {
  const {
    items,
    total,
    loading,
    removeFromCart,
    updateQuantity,
  } = useCart();

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="container-custom py-20 text-center">
        <p className="text-muted-foreground text-lg">Loading cart...</p>
      </div>
    );
  }

  // ================= EMPTY =================
  if (!loading && items.length === 0) {
    return (
      <div className="container-custom py-20 text-center">
        <h1 className="font-display text-2xl mb-4">Your cart is empty</h1>
        <Link to="/" className="btn-primary inline-block">
          Continue Shopping
        </Link>
      </div>
    );
  }

  // ================= CART =================
  return (
    <div className="container-custom py-8 md:py-16">
      <h1 className="font-display text-3xl md:text-4xl font-semibold mb-8">
        Shopping Cart
      </h1>

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
        {/* ITEMS */}
        <div className="space-y-6">
          {items.map((item) => (
            <div
              key={item.product.id}
              className="flex items-center gap-4 border-b pb-4"
            >
              <img
                src={item.product.image_url}
                alt={item.product.name}
                className="w-24 h-24 object-cover rounded-md"
              />

              <div className="flex-grow">
                <h4 className="font-medium">{item.product.name}</h4>
                <p className="text-muted-foreground text-sm">
                  ₹{item.product.price.toFixed(2)}
                </p>

                {/* QUANTITY */}
                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() =>
                      updateQuantity(
                        item.product.id,
                        Math.max(1, item.quantity - 1)
                      )
                    }
                    className="p-1 hover:bg-muted rounded"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <span className="px-2">{item.quantity}</span>

                  <button
                    onClick={() =>
                      updateQuantity(
                        item.product.id,
                        item.quantity + 1
                      )
                    }
                    className="p-1 hover:bg-muted rounded"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* REMOVE */}
              <button
                onClick={() => removeFromCart(item.product.id)}
                className="p-2 hover:bg-muted rounded"
              >
                <Trash className="w-5 h-5 text-red-500" />
              </button>
            </div>
          ))}
        </div>

        {/* SUMMARY */}
        <div className="bg-secondary p-6 rounded-lg h-fit sticky top-24">
          <h2 className="font-display text-xl font-semibold mb-4">
            Order Summary
          </h2>

          <div className="flex justify-between mb-2 text-muted-foreground">
            <span>Subtotal</span>
            <span>₹{total.toFixed(2)}</span>
          </div>

          <Link to="/checkout" className="btn-primary w-full mt-6">
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;
