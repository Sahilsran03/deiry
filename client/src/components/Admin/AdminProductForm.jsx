import { useState, useEffect } from 'react';

export default function AdminProductForm({ onSubmit, existing, onCancel }) {
  const [form, setForm] = useState({
    name: '',
    price: '',
    fat: '',
    type: 'milk',
    stock: '',
    description: '',
    image: null,
  });

  useEffect(() => {
    if (existing) {
      setForm(existing);
    }
  }, [existing]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') setForm({ ...form, image: files[0] });
    else setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value) data.append(key, value);
    });
    await onSubmit(data);
    setForm({ name: '', price: '', fat: '', type: 'milk', stock: '', description: '', image: null });
  };

  return (
    <form onSubmit={handleSubmit} className="card p-4 shadow-sm">
      <h5 className="mb-3">{existing ? "Update" : "Add"} Product</h5>

      <div className="mb-3">
        <label className="form-label">Product Name</label>
        <input
          name="name"
          className="form-control"
          value={form.name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Price</label>
        <input
          name="price"
          type="number"
          className="form-control"
          value={form.price}
          onChange={handleChange}
          required
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Fat (%)</label>
        <input
          name="fat"
          className="form-control"
          value={form.fat}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Stock</label>
        <input
          name="stock"
          type="number"
          className="form-control"
          value={form.stock}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Description</label>
        <input
          name="description"
          className="form-control"
          value={form.description}
          onChange={handleChange}
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Type</label>
        <select
          name="type"
          className="form-select"
          value={form.type}
          onChange={handleChange}
        >
          <option value="milk">Milk</option>
          <option value="paneer">Paneer</option>
          <option value="ghee">Ghee</option>
        </select>
      </div>

      <div className="mb-3">
        <label className="form-label">Image</label>
        <input
          name="image"
          type="file"
          accept="image/*"
          className="form-control"
          onChange={handleChange}
        />
      </div>

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-primary">
          {existing ? "Update" : "Add"} Product
        </button>
        {existing && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
