import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Styles from './Cart.module.css';
import { clearCart, getCart, removeFromCart, setCartQuantity } from '../utils/cart';

function Cart() {
    const [items, setItems] = useState(getCart);
    const [phone, setPhone] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [placingOrder, setPlacingOrder] = useState(false);
    const [orderError, setOrderError] = useState('');
    const [placedOrder, setPlacedOrder] = useState(null);

    useEffect(() => {
        const refreshCart = () => setItems(getCart());
        window.addEventListener('cartUpdated', refreshCart);
        return () => window.removeEventListener('cartUpdated', refreshCart);
    }, []);

    const subtotal = items.reduce((total, item) => total + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0);

    const handleQuantityChange = (id, quantity) => {
        setCartQuantity(id, quantity);
        setItems(getCart());
    };

    const handleRemove = (id) => {
        removeFromCart(id);
        setItems(getCart());
    };

    const handlePlaceOrder = async (event) => {
        event.preventDefault();
        setOrderError('');
        setPlacingOrder(true);
        try {
            const response = await axios.post('/api/orders', {
                customerName,
                phone,
                items: items.map(({ id, quantity }) => ({ id, quantity })),
            });
            setPlacedOrder(response.data);
            clearCart();
            setItems([]);
        } catch (error) {
            setOrderError(error.response?.data?.message || 'Could not place your order. Please try again.');
        } finally {
            setPlacingOrder(false);
        }
    };

    return (
        <main className={Styles.cartPage}>
            <div className={Styles.cartContent}>
                <header className={Styles.cartHeader}>
                    <h1>Your cart</h1>
                    <p className={Styles.cartIntro}>Review your picks before you place your order.</p>
                </header>

                {placedOrder ? (
                    <section className={Styles.orderSuccess} role="status">
                        <div className={Styles.emptyMark} aria-hidden="true">✓</div>
                        <h2>Order received</h2>
                        <p>Your order number is <strong>{placedOrder.orderId}</strong>. Send the total of ${Number(placedOrder.total).toFixed(2)} with Zelle, then check your payment status below.</p>
                        <Link className={Styles.shopButton} to={`/order-status?phone=${encodeURIComponent(phone)}`}>Check order status</Link>
                    </section>
                ) : items.length ? (
                    <div className={Styles.cartLayout}>
                        <section className={Styles.cartItems} aria-label="Cart items">
                            <div className={Styles.sectionHeading}>
                                <h2>Your items</h2>
                                <span>{items.reduce((count, item) => count + (Number(item.quantity) || 0), 0)} in cart</span>
                            </div>
                            {items.map((item) => (
                                <article className={Styles.cartItem} key={item.id}>
                                    <div className={Styles.cartImage}>
                                        {item.image ? <img src={item.image} alt={item.name} /> : <span aria-hidden="true">JM</span>}
                                    </div>
                                    <div className={Styles.cartItemDetails}>
                                        <h3>{item.name}</h3>
                                        <p className={Styles.unitPrice}>${(Number(item.price) || 0).toFixed(2)} each</p>
                                        <div className={Styles.itemActions}>
                                            <div className={Styles.quantityControl} aria-label={`Quantity for ${item.name}`}>
                                                <button type="button" onClick={() => handleQuantityChange(item.id, item.quantity - 1)} aria-label={`Decrease ${item.name} quantity`}>−</button>
                                                <span aria-live="polite">{item.quantity}</span>
                                                <button type="button" onClick={() => handleQuantityChange(item.id, item.quantity + 1)} aria-label={`Increase ${item.name} quantity`}>+</button>
                                            </div>
                                            <button className={Styles.removeButton} type="button" onClick={() => handleRemove(item.id)}>Remove</button>
                                        </div>
                                    </div>
                                    <p className={Styles.cartItemPrice}>${((Number(item.price) || 0) * (Number(item.quantity) || 0)).toFixed(2)}</p>
                                </article>
                            ))}
                            <Link className={Styles.continueLink} to="/">← Continue shopping</Link>
                        </section>

                        <aside className={Styles.cartSummary} aria-label="Order summary">
                            <h2>Order summary</h2>
                            <div className={Styles.summaryLine}><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
                            <p className={Styles.summaryNote}>Submit your order, then pay the total with Zelle. We’ll use your phone number to find your order status.</p>
                            <form className={Styles.orderForm} onSubmit={handlePlaceOrder}>
                                <label htmlFor="order-name">Your name</label>
                                <input id="order-name" type="text" autoComplete="name" maxLength="100" value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Full name" required />
                                <label htmlFor="order-phone">Phone number</label>
                                <input id="order-phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="(555) 555-5555" required />
                                {orderError && <p className={Styles.orderError} role="alert">{orderError}</p>}
                                <button className={Styles.orderButton} type="submit" disabled={placingOrder}>{placingOrder ? 'Submitting…' : 'Place order'}</button>
                            </form>
                            <p className={Styles.paymentNote}>Your order will show as unpaid until the Zelle payment is confirmed.</p>
                            <p className={Styles.paymentNote}>Please Zelle 661-678-5555</p>
                        </aside>
                    </div>
                ) : (
                    <section className={Styles.emptyCart}>
                        <div className={Styles.emptyMark} aria-hidden="true">♡</div>
                        <h2>Your cart is empty</h2>
                        <p>Find something good for your next meal.</p>
                        <Link className={Styles.shopButton} to="/">Browse meals</Link>
                    </section>
                )}
            </div>
        </main>
    );
}

export default Cart;
