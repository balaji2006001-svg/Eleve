import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";

const API_URL = "http://localhost:5000/api";

export interface Product {
  id: number;
  name: string;
  price: number;
  image_url: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  total: number;
  loading: boolean;
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  // ================= REFRESH CART =================
  const refreshCart = async () => {
    if (!user?.id) {
      setItems([]);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/cart/${user.id}`);
      const data = await res.json();

      const normalized: CartItem[] = data.map((item: any) => ({
        product: {
          id: item.id,
          name: item.name,
          price: Number(item.price),
          image_url: item.image_url,
        },
        quantity: item.quantity,
      }));

      setItems(normalized);
    } catch (err) {
      console.error("Failed to load cart:", err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  // ================= ADD =================
  const addToCart = async (productId: number, quantity = 1) => {
    if (!user?.id) return;

    await fetch(`${API_URL}/cart/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        productId,
        quantity,
      }),
    });

    await refreshCart();
  };

  // ================= UPDATE =================
  const updateQuantity = async (productId: number, quantity: number) => {
    if (!user?.id) return;

    await fetch(`${API_URL}/cart/update`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        productId,
        quantity,
      }),
    });

    await refreshCart();
  };

  // ================= REMOVE =================
  const removeFromCart = async (productId: number) => {
    if (!user?.id) return;

    await fetch(`${API_URL}/cart/remove`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        productId,
      }),
    });

    await refreshCart();
  };

  useEffect(() => {
    refreshCart();
  }, [user?.id]);

  const total = items.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        total,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
