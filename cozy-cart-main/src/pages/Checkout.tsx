import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle } from "lucide-react";

const Checkout = () => {
  const { items, total, refreshCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const [formData, setFormData] = useState({
    address: "",
    city: "",
    postalCode: "",
    country: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated || !user) {
      toast.error("Please login to place an order.");
      navigate("/login");
      return;
    }

    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          items: items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
            price: i.product.price,
          })),
          total,
          shippingAddress: formData,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to place order");
      }

      setOrderPlaced(true);
      toast.success("Order placed successfully!");
      refreshCart();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ================= EMPTY CART =================
  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="container-custom py-20 text-center">
        <h1 className="font-display text-2xl mb-4">Your cart is empty</h1>
        <Link to="/" className="btn-primary inline-block">
          Continue Shopping
        </Link>
      </div>
    );
  }

  // ================= ORDER SUCCESS =================
  if (orderPlaced) {
    return (
      <div className="container-custom py-20 text-center">
        <CheckCircle className="w-20 h-20 text-accent mx-auto mb-6" />
        <h1 className="font-display text-3xl font-semibold mb-4">
          Thank You for Your Order!
        </h1>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          Your order has been placed successfully.
        </p>
        <Link to="/" className="btn-primary inline-block">
          Continue Shopping
        </Link>
      </div>
    );
  }

  const shippingCost = total >= 100 ? 0 : 10;
  const grandTotal = total + shippingCost;

  return (
    <div className="container-custom py-8 md:py-16">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8"
      >
        <ArrowLeft className="w-4 h-4" /> Back to cart
      </Link>

      <h1 className="font-display text-3xl md:text-4xl font-semibold mb-8">
        Checkout
      </h1>

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
        {/* ================= SHIPPING FORM ================= */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <h2 className="font-display text-xl font-semibold">
            Shipping Information
          </h2>

          <input
            name="address"
            placeholder="Address"
            required
            value={formData.address}
            onChange={handleChange}
            className="input-field w-full"
          />

          <input
            name="city"
            placeholder="City"
            required
            value={formData.city}
            onChange={handleChange}
            className="input-field w-full"
          />

          <input
            name="postalCode"
            placeholder="Postal Code"
            required
            value={formData.postalCode}
            onChange={handleChange}
            className="input-field w-full"
          />

          <input
            name="country"
            placeholder="Country"
            required
            value={formData.country}
            onChange={handleChange}
            className="input-field w-full"
          />

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full disabled:opacity-50"
          >
            {loading ? "Processing..." : `Pay ₹${grandTotal.toFixed(2)}`}
          </button>
        </form>

        {/* ================= ORDER SUMMARY ================= */}
        <div className="bg-secondary p-6 rounded-lg h-fit sticky top-24">
          <h2 className="font-display text-xl font-semibold mb-4">
            Order Summary
          </h2>

          {items.map((item) => (
            <div key={item.product.id} className="flex gap-4 mb-4">
              <img
                src={item.product.image_url}
                alt={item.product.name}
                className="w-16 h-16 object-cover rounded-md"
              />
              <div className="flex-grow">
                <h4 className="font-medium">{item.product.name}</h4>
                <p className="text-sm text-muted-foreground">
                  Qty: {item.quantity}
                </p>
              </div>
              <span>
                ₹{(item.product.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Shipping</span>
              <span>
                {shippingCost === 0 ? "Free" : `₹${shippingCost}`}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-lg border-t pt-2">
              <span>Total</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
