// client/src/pages/Checkout.jsx
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios"; // your axios instance (baseURL => http://localhost:8080/api)
import { useNavigate } from "react-router-dom";

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [coords, setCoords] = useState(null); // { lat, lng }
  const [verified, setVerified] = useState(false);
  const [message, setMessage] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  // Require login before using checkout UI
  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  // Nominatim autocomplete
  const handleAddressChange = async (e) => {
    const q = e.target.value;
    setAddress(q);
    setCity("");
    setPincode("");
    setCoords(null);

    if (!q || q.length < 3) {
      setSuggestions([]);
      return;
    }

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=${encodeURIComponent(
          q
        )}&limit=6`
      );
      const data = await res.json();
      setSuggestions(data || []);
    } catch (err) {
      console.error("Nominatim autocomplete error", err);
      setSuggestions([]);
    }
  };

  // user selects suggestion
  const handleSelectSuggestion = (place) => {
    setAddress(place.display_name || "");
    const addr = place.address || {};
    setCity(addr.city || addr.town || addr.village || addr.county || "");
    setPincode(addr.postcode || "");
    setCoords({ lat: parseFloat(place.lat), lng: parseFloat(place.lon) });
    setSuggestions([]);
  };

  // Use current GPS location + reverse geocode via Nominatim
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          setCoords({ lat: latitude, lng: longitude });

          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
          );
          const json = await res.json();
          if (json) {
            setAddress(json.display_name || "");
            const addr = json.address || {};
            setCity(addr.city || addr.town || addr.village || addr.county || "");
            setPincode(addr.postcode || "");
          }
        } catch (err) {
          console.error("Reverse geocode failed", err);
          alert("Unable to resolve address from your location.");
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error("Geolocation error", err);
        alert("Unable to get your location — permission denied or unavailable.");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  // Build full order payload and send to backend
  const handlePlaceOrder = async () => {
    setMessage("");
    if (!user) {
      setMessage("Please login to place an order.");
      navigate("/login");
      return;
    }

    // validate required fields (none should be null)
    if (!address || !city || !pincode) {
      setMessage("Please provide full address (address, city, pincode).");
      return;
    }
    if (!cart || cart.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }
    if (!verified) {
      setMessage("Please confirm delivery verification (checkbox).");
      return;
    }

    const orderPayload = {
      userId: user._id,
      userName: user.name || user.fullName || "Customer",
      userPhone: user.phone || user.phoneNumber || "",

      location: {
        address,
        city,
        pincode,
        coordinates: coords, // may be null if user typed
      },

      payment: {
        method: paymentMethod,
        status: paymentMethod === "COD" ? "Pending" : "Paid",
      },

      items: cart.map((i) => ({
        productId: i._id,
        name: i.name,
        qty: i.qty,
        price: i.price,
      })),

      totalAmount: total,
      deliveryVerification: verified ? "manual" : "none",
    };

    try {
      setLoading(true);
      const res = await API.post("/orders", orderPayload); // backend route
      clearCart();

      const { orderId, invoicePath, otp } = res.data || {};
      setMessage(`✅ Order placed. Delivery OTP: ${otp}`);

      // open invoice if backend returned path
      if (invoicePath) {
        // invoicePath expected like '/invoices/<orderId>.pdf'
        window.open(invoicePath, "_blank");
      }

      // redirect to orders page or order detail
      setTimeout(() => navigate("/orders"), 1200);
    } catch (err) {
      console.error("Place order error:", err);
      setMessage(err.response?.data?.error || "Failed to place order. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Checkout</h2>

      {/* Address input + suggestions */}
      <div className="mb-3">
        <label className="form-label">Delivery Address</label>
        <div className="input-group">
          <input
            className="form-control"
            value={address}
            onChange={handleAddressChange}
            placeholder="Start typing address (or use current location)"
            aria-label="Delivery address"
          />
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={handleUseCurrentLocation}
            disabled={loading}
          >
            {loading ? "Detecting..." : "Use Current Location"}
          </button>
        </div>

        {suggestions.length > 0 && (
          <ul className="list-group mt-1">
            {suggestions.map((s, i) => (
              <li
                key={i}
                className="list-group-item list-group-item-action"
                onClick={() => handleSelectSuggestion(s)}
                style={{ cursor: "pointer" }}
              >
                {s.display_name}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* preview extracted address */}
      <div className="alert alert-light">
        <strong>Address:</strong> {address || "-"} <br />
        <strong>City:</strong> {city || "-"} &nbsp;
        <strong>Pincode:</strong> {pincode || "-"} <br />
        <strong>Coordinates:</strong>{" "}
        {coords ? `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}` : "-"}
      </div>

      {/* Payment */}
      <div className="mb-3">
        <label className="form-label">Payment Method</label>
        <div className="form-check">
          <input
            id="pay-cod"
            className="form-check-input"
            type="radio"
            name="payment"
            value="COD"
            checked={paymentMethod === "COD"}
            onChange={() => setPaymentMethod("COD")}
          />
          <label className="form-check-label" htmlFor="pay-cod">
            Cash on Delivery (COD)
          </label>
        </div>
        <div className="form-check">
          <input
            id="pay-online"
            className="form-check-input"
            type="radio"
            name="payment"
            value="Online"
            checked={paymentMethod === "Online"}
            onChange={() => setPaymentMethod("Online")}
          />
          <label className="form-check-label" htmlFor="pay-online">
            Online Payment (Paytm / Razorpay)
          </label>
        </div>
      </div>

      {/* Verification */}
      <div className="form-check mb-3">
        <input
          id="verify"
          className="form-check-input"
          type="checkbox"
          checked={verified}
          onChange={(e) => setVerified(e.target.checked)}
        />
        <label className="form-check-label" htmlFor="verify">
          I confirm delivery details (manual or OTP verification on delivery)
        </label>
      </div>

      {/* Summary & Place order */}
      <div className="mb-3">
        <h5>Total Amount: ₹{total}</h5>
      </div>

      <button
        className="btn btn-success"
        onClick={handlePlaceOrder}
        disabled={loading}
      >
        {loading ? "Placing order..." : "Place Order"}
      </button>

      {message && <div className="alert alert-info mt-3">{message}</div>}
    </div>
  );
}
