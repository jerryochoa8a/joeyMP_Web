import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import Styles from './OrderStatus.module.css';

function OrderStatus() {
    const location = useLocation();
    const initialPhone = new URLSearchParams(location.search).get('phone') || '';
    const [phone, setPhone] = useState(initialPhone);
    const [orders, setOrders] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const lookupOrders = async (event) => {
        event.preventDefault();
        setError('');
        setOrders(null);
        setLoading(true);
        try {
            const response = await axios.get('/api/orders/status', { params: { phone } });
            setOrders(response.data);
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Could not look up your order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className={Styles.page}>
            <section className={Styles.content}>
                <p className={Styles.eyebrow}>JOEY MEAL PREP</p>
                <h1>Check your order</h1>
                <p className={Styles.intro}>Enter the phone number you used when placing your order.</p>
                <form className={Styles.lookupForm} onSubmit={lookupOrders}>
                    <label htmlFor="status-phone">Phone number</label>
                    <input id="status-phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="(555) 555-5555" required />
                    <button type="submit" disabled={loading}>{loading ? 'Looking up…' : 'Find my orders'}</button>
                </form>
                {error && <p className={Styles.error} role="alert">{error}</p>}
                {orders && (orders.length ? (
                    <div className={Styles.results} aria-live="polite">
                        <h2>Your orders</h2>
                        {orders.map((order) => (
                            <article className={Styles.orderCard} key={order._id}>
                                <div className={Styles.orderTop}>
                                    <div>
                                        <span className={Styles.orderId}>Order {order._id}</span>
                                        <p>{new Date(order.createdAt).toLocaleString()}</p>
                                    </div>
                                    <div className={Styles.statusStack}>
                                        <span className={`${Styles.status} ${order.isPaid ? Styles.paid : Styles.unpaid}`}>
                                            {order.isPaid ? 'Paid' : 'Awaiting payment'}
                                        </span>
                                        <span className={`${Styles.status} ${order.isPrepared ? Styles.paid : Styles.preparing}`}>
                                            {order.isPrepared ? 'Prepared' : 'Being prepared'}
                                        </span>
                                    </div>
                                </div>
                                <ul className={Styles.orderItems}>
                                    {order.items.map((item, index) => <li key={`${order._id}-${index}`}><span>{item.quantity} × {item.name}</span></li>)}
                                </ul>
                                <div className={Styles.total}><span>Total</span><strong>${Number(order.total).toFixed(2)}</strong></div>
                            </article>
                        ))}
                    </div>
                ) : <p className={Styles.noOrders} role="status">No orders were found for that phone number.</p>)}
            </section>
        </main>
    );
}

export default OrderStatus;
