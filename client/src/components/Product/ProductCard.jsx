import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth(); // ✅ get user context
  const navigate = useNavigate(); // ✅ for redirect

  const handleAddToCart = () => {
    if (!user) {
      navigate("/login");
    } else {
      addToCart(product);
      navigate("/cart");
    }
  };

  return (
    <div className="col-md-4 col-lg-3 mb-4">
      <div className="card h-100 shadow-sm">
        <img
          src={product.image}
          className="card-img-top"
          alt={product.name}
          style={{ height: "200px", objectFit: "cover" }}
        />
        <div className="card-body">
          <h5 className="card-title">{product.name}</h5>
          <h6 className="card-subtitle mb-2 text-muted text-capitalize">{product.type}</h6>
          <p className="card-text mb-1">Fat: {product.fat}</p>
          <p className="card-text mb-1">Price: ₹{product.price}</p>
          <p className={`card-text ${product.stock > 0 ? "text-success" : "text-danger"}`}>
            {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
          </p>

          <button onClick={handleAddToCart} className="btn btn-success w-100 mt-2">
            Add To Cart
          </button>
        </div>
      </div>
    </div>
  );
}
