import { useEffect, useState } from 'react';
import ProductCard from './ProductCard';
import API from '../../api/axios';






export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState("");
  
  const fetchProducts = async () => {
    try {
      const res = await API.get(`/products${filter ? `?type=${filter}` : ''}`);
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [filter]);

  return (
    <div className="container py-4">
    <h2 className="text-center mb-4">Our Dairy Products</h2>
  
    {/* Filter Buttons */}
    <div className="mb-4 d-flex justify-content-center gap-2 flex-wrap">
      {['all', 'milk', 'ghee', 'paneer'].map((type) => (
        <button
          key={type}
          onClick={() => setFilter(type === 'all' ? '' : type)}
          className={`btn btn-sm ${filter === type || (type === 'all' && filter === '') 
            ? 'btn-success' 
            : 'btn-outline-secondary'}`}
        >
          {type.toUpperCase()}
        </button>
      ))}
    </div>
  
    {/* Product Cards */}
    <div className="row">
      {products.length === 0 ? (
        <div className="col-12 text-center text-muted">No products found.</div>
      ) : (
        products.map((product) => <ProductCard key={product._id} product={product} />)
      )}
    </div>
  </div>
  
  );
}
