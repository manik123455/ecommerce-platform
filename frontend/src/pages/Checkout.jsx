





import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, fetchCart } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [processing, setProcessing] = useState(false);

  const [cardForm, setCardForm] = useState({
    card_number: "",
    expiry: "",
    cvv: "",
  });

  const [addressForm, setAddressForm] = useState({
    full_name: "",
    phone: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
    is_default: true,
  });

  const fetchAddresses = async () => {
    try {
      const response = await api.get("/addresses");
      setAddresses(response.data);

      if (response.data.length > 0) {
        setSelectedAddressId(response.data[0].id);
      }
    } catch (error) {
      alert(error.response?.data?.message || "Failed to load addresses");
    }
  };

  useEffect(() => {
    fetchCart();
    fetchAddresses();
  }, []);

  const total = cartItems.reduce((sum, item) => {
    const price = Number(item.discount_price || item.price);
    return sum + price * item.quantity;
  }, 0);

  const selectedAddress = addresses.find(
    (address) => address.id === Number(selectedAddressId)
  );

  const handleAddressChange = (event) => {
    const { name, value, type, checked } = event.target;

    setAddressForm((currentForm) => ({
      ...currentForm,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCardChange = (event) => {
    const { name, value } = event.target;

    setCardForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  };

  const addAddress = async (event) => {
    event.preventDefault();

    try {
      const response = await api.post("/addresses", addressForm);
      const newAddress = response.data.address;

      setAddresses((currentAddresses) => [
        newAddress,
        ...currentAddresses,
      ]);

      setSelectedAddressId(newAddress.id);
      alert("Address added successfully");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add address");
    }
  };

  const validateCard = () => {
    const cardNumber = cardForm.card_number.replace(/\s/g, "");

    if (!/^\d{16}$/.test(cardNumber)) {
      alert("Card number must contain 16 digits");
      return false;
    }

    if (!/^\d{2}\/\d{2}$/.test(cardForm.expiry)) {
      alert("Expiry must use MM/YY format");
      return false;
    }

    if (!/^\d{3,4}$/.test(cardForm.cvv)) {
      alert("Enter a valid CVV");
      return false;
    }

    return true;
  };

  const placeOrder = async () => {
    if (!selectedAddressId) {
      alert("Please select or add an address");
      return;
    }

    if (cartItems.length === 0) {
      alert("Your cart is empty");
      navigate("/cart");
      return;
    }

    if (paymentMethod === "CARD" && !validateCard()) {
      return;
    }

    try {
      setProcessing(true);

      if (paymentMethod === "CARD") {
        const response = await api.post("/payments/card/initiate", {
          address_id: Number(selectedAddressId),
          card_number: cardForm.card_number,
          expiry: cardForm.expiry,
          cvv: cardForm.cvv,
        });

        navigate(`/payment/verify/${response.data.attempt_id}`);
        return;
      }

      // await api.post("/orders", {
      //   address_id: Number(selectedAddressId),
      //   payment_method: paymentMethod,
      // });

      // await fetchCart();
      // alert("Order placed successfully");
      // navigate("/orders");
      const response = await api.post("/orders", {
  address_id: Number(selectedAddressId),
  payment_method: paymentMethod,
});

await fetchCart();

navigate("/order-success", {
  state: {
    order: response.data.order,
  },
});
    } catch (error) {
      //alert(error.response?.data?.message || "Payment initiation failed");
      toast.error(error.response?.data?.message || "Payment initiation failed");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="payment-page">
      <div className="payment-main">
        <section className="delivery-box">
          <div>
            <h2>
              Delivering to{" "}
              {selectedAddress?.full_name || "your address"}
            </h2>

            {selectedAddress ? (
              <p>
                {selectedAddress.address_line1}
                {selectedAddress.address_line2 &&
                  `, ${selectedAddress.address_line2}`}
                , {selectedAddress.city}, {selectedAddress.state},{" "}
                {selectedAddress.postal_code}, {selectedAddress.country}
              </p>
            ) : (
              <p>Please add a delivery address.</p>
            )}
          </div>

          <select
            value={selectedAddressId}
            onChange={(event) => setSelectedAddressId(event.target.value)}
          >
            <option value="">Select address</option>

            {addresses.map((address) => (
              <option key={address.id} value={address.id}>
                {address.full_name} - {address.city}
              </option>
            ))}
          </select>
        </section>

        <section className="payment-box">
          <h2>Payment method</h2>

          <div className="balance-box">
            <h3>Your available balance</h3>

            <div className="gift-row">
              <span>+</span>
              <input placeholder="Enter Code" />
              <button type="button">Apply</button>
            </div>
          </div>

          <h3>Another payment method</h3>

          <label className="payment-option">
            <input
              type="radio"
              checked={paymentMethod === "CARD"}
              onChange={() => setPaymentMethod("CARD")}
            />

            <div>
              <strong>Credit or debit card</strong>

              <div className="card-badges">
                <span>VISA</span>
                <span>MasterCard</span>
                <span>RuPay</span>
              </div>
            </div>
          </label>

          {paymentMethod === "CARD" && (
            <div className="card-form">
              <input
                name="card_number"
                placeholder="16-digit card number"
                value={cardForm.card_number}
                onChange={handleCardChange}
                maxLength={19}
              />

              <div className="form-row">
                <input
                  name="expiry"
                  placeholder="MM/YY"
                  value={cardForm.expiry}
                  onChange={handleCardChange}
                  maxLength={5}
                />

                <input
                  name="cvv"
                  type="password"
                  placeholder="CVV"
                  value={cardForm.cvv}
                  onChange={handleCardChange}
                  maxLength={4}
                />
              </div>

              <p className="small-note">
                A payment OTP will be sent to your registered email.
              </p>
            </div>
          )}

          <label className="payment-option">
            <input
              type="radio"
              checked={paymentMethod === "UPI"}
              onChange={() => setPaymentMethod("UPI")}
            />

            <div>
              <strong>Scan and Pay with UPI</strong>
              <p>Complete the UPI payment after placing the order.</p>
            </div>
          </label>

          <label className="payment-option">
            <input
              type="radio"
              checked={paymentMethod === "COD"}
              onChange={() => setPaymentMethod("COD")}
            />

            <div>
              <strong>Cash on Delivery / Pay on Delivery</strong>
              <p>Pay when your order arrives.</p>
            </div>
          </label>
        </section>

        <section className="payment-box">
          <h2>Add new delivery address</h2>

          <form onSubmit={addAddress} className="address-form">
            <input
              name="full_name"
              placeholder="Full name"
              value={addressForm.full_name}
              onChange={handleAddressChange}
              required
            />

            <input
              name="phone"
              placeholder="Phone"
              value={addressForm.phone}
              onChange={handleAddressChange}
              required
            />

            <input
              name="address_line1"
              placeholder="Address line 1"
              value={addressForm.address_line1}
              onChange={handleAddressChange}
              required
            />

            <input
              name="address_line2"
              placeholder="Address line 2"
              value={addressForm.address_line2}
              onChange={handleAddressChange}
            />

            <div className="form-row">
              <input
                name="city"
                placeholder="City"
                value={addressForm.city}
                onChange={handleAddressChange}
                required
              />

              <input
                name="state"
                placeholder="State"
                value={addressForm.state}
                onChange={handleAddressChange}
                required
              />
            </div>

            <div className="form-row">
              <input
                name="postal_code"
                placeholder="Postal code"
                value={addressForm.postal_code}
                onChange={handleAddressChange}
                required
              />

              <input
                name="country"
                placeholder="Country"
                value={addressForm.country}
                onChange={handleAddressChange}
                required
              />
            </div>

            <button className="primary-button">Save Address</button>
          </form>
        </section>
      </div>

      <aside className="payment-summary">
        <button
          className="use-payment-button"
          onClick={placeOrder}
          disabled={processing || cartItems.length === 0}
        >
          {processing
            ? "Processing..."
            : paymentMethod === "CARD"
              ? "Continue to OTP Verification"
              : "Place Order"}
        </button>

        <div className="summary-lines">
          <p>
            <span>Items:</span>
            <strong>₹{total.toFixed(2)}</strong>
          </p>

          <p>
            <span>Delivery:</span>
            <strong>₹0.00</strong>
          </p>

          <h2>
            <span>Order Total:</span>
            <strong>₹{total.toFixed(2)}</strong>
          </h2>
        </div>
      </aside>
    </div>
  );
};

export default Checkout;

