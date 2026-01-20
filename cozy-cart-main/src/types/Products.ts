export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;     // match backend
  inStock: boolean;  // match backend
}
