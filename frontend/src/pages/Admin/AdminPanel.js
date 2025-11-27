import React, { useState, useEffect } from 'react';
import { userApi } from '../axios_config';
import Loader from '../../components/Loader/Loader';
import './AdminPanel.css';
import { dateTimeFormatter } from '../../utils/formatters';

const API_URL = "http://localhost:3001";

const AdminPayments = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPendingPayments = async () => {
            try {
                const response = await userApi.get(`${API_URL}/admin/payments`);
                setPayments(response.data);
            } catch (err) {
                console.error('Error fetching pending payments:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchPendingPayments();
    }, []);

    const handleConfirmPayment = async (id) => {
        try {
            await userApi.post(`${API_URL}/admin/payments/`, { payment_id: id, submit: true });
            setPayments(payments.filter(payment => payment.id !== id));
        } catch (err) {
            console.error('Error confirming payment:', err);
        }
    };

    const handleRejectPayment = async (id) => {
        try {
            await userApi.post(`${API_URL}/admin/payments/`, { payment_id: id, submit: false });
            setPayments(payments.filter(payment => payment.id !== id));
        } catch (err) {
            console.error('Error rejecting payment:', err);
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="admin-page">
            <h2>Pending Payments</h2>
            {payments.length === 0 ? (
                <p>No pending payments found.</p>
            ) : (
                <table className="admin-payments-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Order ID</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payments.map(payment => (
                            <tr key={payment.id}>
                                <td>{payment.id}</td>
                                <td>{payment.order_id}</td>
                                <td>${(+payment.amount).toFixed(2)}</td>
                                <td>{dateTimeFormatter.format(new Date(payment.payment_date))}</td>
                                <td>
                                    <div className="payment-actions">
                                        <button className="btn btn-success" onClick={() => handleConfirmPayment(payment.id)}>
                                            Confirm
                                        </button>
                                        <button className="btn btn-danger" onClick={() => handleRejectPayment(payment.id)}>
                                            Reject
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default AdminPayments;