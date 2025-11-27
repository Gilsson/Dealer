import React, {useState, useEffect} from 'react';
import { userApi } from '../axios_config';
import './Orders.css';
import { toast } from 'sonner';
import Loader from '../../components/Loader/Loader';
import { dateTimeFormatter } from '../../utils/formatters';

const API_URL = "http://localhost:3001";

const getStatusBadge = (statusId) => {
    switch (statusId) {
        case 1: return { text: "Pending", className: "status-pending" };
        case 2: return { text: "Completed", className: "status-completed" };
        case 3: return { text: "Failed", className: "status-failed" };
        case 4: return { text: "Partial", className: "status-partial" };
        default: return { text: "Unknown", className: "status-unknown" };
    }
};

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [payments, setPayments] = useState({});
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [paymentAmount, setPaymentAmount] = useState("");

    const fetchAllData = async () => {
        try {
            const [ordersResponse, paymentsResponse] = await Promise.all([
                userApi.get(`${API_URL}/orders`, { withCredentials: true }),
                userApi.get(`${API_URL}/orders/payments`, { withCredentials: true })
            ]);
            setOrders(ordersResponse.data);
            const paymentsMap = paymentsResponse.data.reduce((map, payment) => {
                if (!map[payment.order_id]) {
                    map[payment.order_id] = { payments: [], totalPaid: 0 };
                }
                map[payment.order_id].payments.push(payment);
                if (payment.payment_status_id === 2) {
                    map[payment.order_id].totalPaid += +payment.payment_amount;
                }
                return map;
            }, {});
            setPayments(paymentsMap);
        } catch (err) {
            console.error("Error fetching data:", err);
            toast.error("Failed to load order data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);
    
    const handleProcessPayment = (order) => {
        setSelectedOrder(order);
        setModalOpen(true);
    };
    
    const handleSubmitPayment = async (e) => {
        e.preventDefault();
        if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
            toast.error("Please enter a valid payment amount.");
            return;
        }
        try {
            setLoading(true);
            await userApi.post(
                `${API_URL}/orders/payments`,
                { order_id: selectedOrder.order_id, amount: parseFloat(paymentAmount) },
                { withCredentials: true }
            );
            toast.success("Payment processed successfully!");
            setModalOpen(false);
            setPaymentAmount("");
            await fetchAllData();
        } catch (err) {
            console.error("Error processing payment:", err);
            toast.error(`Failed to process payment: ${err.response?.data?.error || err.message}`);
            setLoading(false);
        }
    };
    
    if (loading) return <Loader />;
    
    const ordersMap = orders.reduce((map, item) => {
        const { order_id, order_date, status_id, order_price, ...carDetails } = item;
        if (!map[order_id]) {
            map[order_id] = { order_date, status_id, order_price, cars: [] };
        }
        map[order_id].cars.push(carDetails);
        return map;
    }, {});
    
    const ordersArray = Object.entries(ordersMap).reverse();

    return (
        <div className='orders-page'>
            <h2>Your Orders</h2>
            {ordersArray.length === 0 ? (
                <p>No orders found.</p>
            ) : (
                ordersArray.map(([orderId, { order_date, status_id, cars, order_price }]) => {
                    const paymentInfo = payments[orderId];
                    const status = getStatusBadge(status_id);
                    return (
                        <div key={orderId} className="order-card">
                            <div className="order-card-header">
                                <h4>Order #{orderId}</h4>
                                <p>Placed on: {dateTimeFormatter.format(new Date(order_date))}</p>
                            </div>

                            {}
                            <div className="order-body">
                                <div className="order-details">
                                    <p><strong>Total Price:</strong> ${parseFloat(order_price).toFixed(2)}</p>
                                    <p><strong>Status:</strong> <span className={`status-badge ${status.className}`}>{status.text}</span></p>
                                </div>

                                {paymentInfo && (
                                    <div className="payment-info">
                                        <p><strong>Total Paid:</strong> ${paymentInfo.totalPaid.toFixed(2)}</p>
                                        <ul>
                                            {paymentInfo.payments.map((p) => {
                                                const paymentStatus = getStatusBadge(p.payment_status_id);
                                                return (
                                                    <li key={p.id}>
                                                        <span>Pay {dateTimeFormatter.format(new Date(p.payment_date))}: ${parseFloat(p.payment_amount).toFixed(2)}</span>
                                                        <span className={`status-badge ${paymentStatus.className}`}>{paymentStatus.text}</span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            <div className="order-car-list">
                                {cars.map((car) => (
                                    <div key={car.car_id} className="order-car-card">
                                        <img
                                            src={`${API_URL}/${car.images[0]?.image_url}`}
                                            alt={car.model_name}
                                            className="order-car-image"
                                        />
                                        <h5>{car.brand_name} {car.model_name}</h5>
                                    </div>
                                ))}
                            </div>
                            <button
                                className="btn btn-primary"
                                style={{marginTop: '20px'}}
                                onClick={() => handleProcessPayment({
                                    order_id: orderId,
                                    total: order_price,
                                    paid: paymentInfo?.totalPaid || 0
                                })}
                            >
                                Process Payment
                            </button>
                        </div>
                    );
                })
            )}

            {modalOpen && (
                <div className="payment-modal-overlay">
                    <div className="payment-modal-content">
                        <h3>Process Payment for Order #{selectedOrder?.order_id}</h3>
                        <p>Amount Due: ${ (selectedOrder?.total - selectedOrder?.paid).toFixed(2) }</p>
                        <form onSubmit={handleSubmitPayment}>
                            <input
                                type="number"
                                placeholder="Enter payment amount"
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(e.target.value)}
                                className="payment-input"
                                step="0.01"
                            />
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn btn-success">Submit Payment</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Orders;