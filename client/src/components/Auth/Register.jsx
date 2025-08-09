import { useState } from 'react';
import API from '../../api/axios';

export default function Register() {
  const [form, setForm] = useState({ name: '', phone: '', password: '' });
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic phone validation (10 digits)
    if (!/^[0-9]{10}$/.test(form.phone)) {
      setSuccess(false);
      setMessage('Please enter a valid 10-digit phone number');
      return;
    }

    try {
      await API.post('/auth/register', form);
      setSuccess(true);
      setMessage('Registered successfully!');
      setForm({ name: '', phone: '', password: '' }); // Clear form
    } catch (err) {
      setSuccess(false);
      setMessage(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div
      className="container d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh" }}
    >
      <div
        className="card shadow p-4"
        style={{ maxWidth: "400px", width: "100%" }}
      >
        <h3 className="text-center mb-3">Register</h3>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              name="name"
              type="text"
              className="form-control"
              placeholder="Enter full name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Phone</label>
            <input
              name="phone"
              type="text"
              className="form-control"
              placeholder="Enter phone number"
              value={form.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              name="password"
              type="password"
              className="form-control"
              placeholder="Enter password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn btn-success w-100">
            Register
          </button>

          {message && (
            <div
              className={`alert mt-3 ${success ? "alert-success" : "alert-danger"}`}
              role="alert"
            >
              {message}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
