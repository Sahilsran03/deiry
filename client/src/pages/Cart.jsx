import { useCart } from "../context/CartContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Cart() {
  const { cart, removeFromCart, clearCart, setQuantity } = useCart();
  const [showAlert, setShowAlert] = useState(false);
  const navigate = useNavigate();

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleClearCart = () => {
    setShowAlert(true);
  };

  return (
    <div className="container py-5">
      <h2 className="mb-4 text-center">🛒 Your Cart</h2>

      {showAlert && (
        <div
          className="alert alert-warning alert-dismissible fade show"
          role="alert"
        >
          Click Delete TO<strong> Clear Cart!</strong>
          <div className="mt-3 d-flex gap-2">
            <button
              className="btn btn-sm btn-danger"
              onClick={() => {
                clearCart();
              }}
            >
              Delete
            </button>
            <button
              onClick={() => setShowAlert(false)}
              className="btn btn-outline-secondary"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {cart.length === 0 && !showAlert ? (
        <p className="text-center text-muted">Your cart is empty.</p>
      ) : (
        <>
          <div className="table-responsive mb-4">
            <table className="table table-bordered align-middle">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th>Price (₹)</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.price}</td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => setQuantity(item._id, e.target.value)}
                        className="form-control"
                      />
                    </td>
                    <td>₹{item.price * item.qty}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => removeFromCart(item._id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card p-4 shadow-sm">
            <h4 className="mb-3">Summary</h4>
            <p className="mb-2">
              <strong>Total:</strong> ₹{total}
            </p>
            <button
              className="btn btn-success w-100 mb-2"
              onClick={() => navigate("/checkout")}
            >
              Place Order
            </button>
            <button
              onClick={() => navigate("/")}
              className="btn btn-outline-primary"
            >
              Add More Products
            </button>
            <br />
            <button
              className="btn btn-outline-secondary w-100"
              onClick={handleClearCart}
            >
              Clear Cart
            </button>
          </div>
        </>
      )}
    </div>
  );
}
