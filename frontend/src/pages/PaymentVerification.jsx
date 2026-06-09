import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";

const PaymentVerification = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const { fetchCart } = useCart();

  const [attempt, setAttempt] = useState(null);
  const [otp, setOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const fetchAttempt = async () => {
      try {
        const response = await api.get(`/payments/attempts/${attemptId}`);
        setAttempt(response.data);
      } catch (error) {
        alert(error.response?.data?.message || "Payment attempt not found");
        navigate("/cart");
      }
    };

    fetchAttempt();
  }, [attemptId, navigate]);

  useEffect(() => {
    if (!attempt?.otp_expires_at) return;

    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.floor(
          (new Date(attempt.otp_expires_at).getTime() - Date.now()) / 1000
        )
      );

      setSecondsLeft(remaining);
    };

    updateTimer();

    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, [attempt]);

  const verifyOtp = async (event) => {
    event.preventDefault();

    if (secondsLeft <= 0) {
      alert("OTP expired. Your order was not placed.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      alert("Enter the 6-digit OTP");
      return;
    }

    try {
      setVerifying(true);

      await api.post("/payments/card/verify", {
        attempt_id: Number(attemptId),
        otp,
      });

      await fetchCart();
      alert("Payment successful. Your order has been placed.");
      navigate("/orders");
    } catch (error) {
      alert(error.response?.data?.message || "OTP verification failed");
    } finally {
      setVerifying(false);
    }
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const expired = secondsLeft <= 0 || attempt?.status === "expired";

  if (!attempt) {
    return <p className="empty-text">Loading payment verification...</p>;
  }

  return (
    <div className="otp-page">
      <div className="otp-card">
        <div className="otp-icon">OTP</div>

        <h1>Verify Your Payment</h1>

        <p>
          A six-digit OTP was sent to your registered email address.
        </p>

        <div className={`otp-timer ${expired ? "expired" : ""}`}>
          {expired
            ? "OTP expired"
            : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
                2,
                "0"
              )}`}
        </div>

        <div className="otp-payment-details">
          <p>
            <span>Amount</span>
            <strong>₹{attempt.total_amount}</strong>
          </p>

          <p>
            <span>Card</span>
            <strong>Ending in {attempt.card_last4}</strong>
          </p>
        </div>

        <form onSubmit={verifyOtp}>
          <input
            className="otp-input"
            value={otp}
            onChange={(event) =>
              setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="Enter 6-digit OTP"
            inputMode="numeric"
            disabled={expired}
          />

          <button
            className="primary-button otp-submit"
            disabled={expired || verifying}
          >
            {verifying ? "Verifying..." : "Verify OTP and Pay"}
          </button>
        </form>

        {expired && (
          <button
            className="otp-return-button"
            onClick={() => navigate("/cart")}
          >
            Return to Cart
          </button>
        )}
      </div>
    </div>
  );
};

export default PaymentVerification;