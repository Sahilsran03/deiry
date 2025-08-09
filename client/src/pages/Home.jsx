import { useAuth } from '../context/AuthContext';
import ProductList from '../components/Product/ProductList';

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Welcome {user?.name || "Guest"}!</h1>
        {user ? (
          <button onClick={logout} className="mt-4 bg-red-600 text-white px-4 py-2 rounded">
            Logout
          </button>
        ) : (
          <p className="text-gray-600">Please login or register to place an order.</p>
        )}
      </div>

      <ProductList />
    </div>
  );
}

