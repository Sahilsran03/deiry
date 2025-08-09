import { useEffect, useState } from 'react';
import API from '../../api/axios';
import AdminProductForm from './AdminProductForm';

export default function ProductManager() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);

  const fetchProducts = async () => {
    const res = await API.get('/products');
    setProducts(res.data);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAdd = async (data) => {
    await API.post('/products', data);
    await fetchProducts();
  };

  const handleUpdate = async (data) => {
    await API.put(`/products/${editingProduct._id}`, data);
    setEditingProduct(null);
    await fetchProducts();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this product?')) {
      await API.delete(`/products/${id}`);
      await fetchProducts();
    }
  };

  return (
    <div className="container py-5">
      <h2 className="text-center mb-4">🛠 Admin Product Manager</h2>

      {/* Product Form */}
      <div className="mb-5">
        <AdminProductForm
          onSubmit={editingProduct ? handleUpdate : handleAdd}
          existing={editingProduct}
          onCancel={() => setEditingProduct(null)}
        />
      </div>

      {/* Product List */}
      <div className="row g-4">
        {products.map((p) => (
          <div key={p._id} className="col-md-6 col-lg-4">
            <div className="card shadow-sm h-100">
              {p.image && (
                <img
                  src={p.image}
                  alt={p.name}
                  className="card-img-top"
                  style={{ height: '200px', objectFit: 'cover' }}
                />
              )}
              <div className="card-body d-flex flex-column justify-content-between">
                <div>
                  <h5 className="card-title">{p.name}</h5>
                  <p className="card-text text-muted mb-1">₹{p.price} | {p.type}</p>
                  <p className="card-text">Fat: {p.fat}% | Stock: {p.stock}</p>
                  <p className="card-text text-truncate" title={p.description}>{p.description}</p>
                </div>
                <div className="d-flex justify-content-end gap-2 mt-3">
                  <button
                    onClick={() => setEditingProduct(p)}
                    className="btn btn-sm btn-warning"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p._id)}
                    className="btn btn-sm btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {products.length === 0 && (
          <p className="text-center text-muted">No products found.</p>
        )}
      </div>
    </div>
  );
}
