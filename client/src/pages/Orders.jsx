import { useEffect, useState } from "react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        if (user) {
          // Logged-in user → send token for authentication
          const token = localStorage.getItem("token");
          const res = await API.get("/orders", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          setOrders(res.data);
        } else {
          // Guest order from localStorage
          const guestOrder = localStorage.getItem("lastGuestOrder");
          if (guestOrder) {
            setOrders([JSON.parse(guestOrder)]);
          }
        }
      } catch (err) {
        console.error("Failed to fetch orders", err);
      }
    };
    fetchOrders();
  }, [user]);

  if (orders.length === 0) {
    return (
      <div className="container mt-5 text-center">
        <h4>No orders found</h4>
        <button className="btn btn-primary mt-3" onClick={() => navigate("/")}>
          🛒 Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <h2 className="mb-4">My Orders</h2>
      {orders.map((order) => (
        <div className="card mb-4 shadow-sm" key={order._id || "guest"}>
          <div className="card-header d-flex justify-content-between">
            <span><strong>Order ID:</strong> {order._id || "Guest Order"}</span>
            <span><strong>Status:</strong> {order.orderStatus || "Pending"}</span>
          </div>
          <div className="card-body">
            <p><strong>Date:</strong> {order.placedAt ? new Date(order.placedAt).toLocaleString() : "N/A"}</p>
            <p><strong>Payment:</strong> {order.paymentMethod || order.payment?.method}</p>
            <p>
              <strong>Address:</strong> 
              {order.address || order.location?.address}, 
              {order.city || order.location?.city}, 
              {order.pincode || order.location?.pincode}
            </p>

            <h5>Items:</h5>
            <ul className="list-group mb-3">
              {order.items.map((item, i) => (
                <li className="list-group-item d-flex justify-content-between" key={i}>
                  {item.name} (x{item.qty})
                  <span>₹{item.price * item.qty}</span>
                </li>
              ))}
            </ul>

            <h5>Total: ₹{order.totalAmount}</h5>
          </div>
        </div>
      ))}
    </div>
  );
}
