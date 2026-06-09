import { Link, useLocation } from "react-router-dom";

const OrderSuccess = () => {
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="order-success-page">
      <div className="order-success-box">
        <div className="success-check">✓</div>

        <div>
          <h1>Order placed successfully</h1>
          <p>A confirmation has been sent to your registered email.</p>

          {order && (
            <p className="success-order-number">
              Order number: <strong>#{order.id}</strong>
            </p>
          )}
        </div>
      </div>

      <div className="success-actions">
        <Link to="/orders" className="primary-button">
          View your orders
        </Link>

        <Link to="/" className="continue-shopping-button">
          Continue shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;