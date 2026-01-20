// API Configuration - Change this to your backend URL
const API_BASE_URL = 'http://localhost:5000/api';

// Helper function for API calls
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('auth_token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Something went wrong');
  }

  return response.json();
}

// ============ PRODUCTS API ============
export const productsAPI = {
  getAll: () => fetchAPI('/products'),
getById: (id: string) => fetchAPI(`/products/${id}`),
};

// ============ AUTH API ============
export const authAPI = {
  login: (email: string, password: string) =>
    fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string) =>
    fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),
};

// ============ ORDERS API ============
export const ordersAPI = {
  create: (orderData: {
    userId: number | string;
    items: { productId: string; quantity: number; price: number }[];
    total: number;
    shippingAddress: object;
  }) =>
    fetchAPI('/orders', {
      method: 'POST',
      body: JSON.stringify({ ...orderData, userId: Number(orderData.userId) }),
    }),

  getByUser: (userId: number | string) => fetchAPI(`/orders/${userId}`),
};
