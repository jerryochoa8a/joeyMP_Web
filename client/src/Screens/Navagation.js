import React, { useEffect, useState } from 'react';
import Container from 'react-bootstrap/Container';
import logo from '../images/Logo.png';
import Styles from './Navagation.module.css';
import Navbar from 'react-bootstrap/Navbar';
import 'bootstrap/dist/css/bootstrap.css';
import { FaShoppingCart } from "react-icons/fa";
import { getCartCount } from '../utils/cart';

function Navagation() {
    const [cartCount, setCartCount] = useState(getCartCount);

    useEffect(() => {
        const updateCartCount = () => setCartCount(getCartCount());
        window.addEventListener('cartUpdated', updateCartCount);
        window.addEventListener('storage', updateCartCount);
        return () => {
            window.removeEventListener('cartUpdated', updateCartCount);
            window.removeEventListener('storage', updateCartCount);
        };
    }, []);

    return (
        <Navbar className={Styles.NavBar} fixed="top">
            <Container fluid className={Styles.navContainer}>

                {/* Centered Logo */}
                <Navbar.Brand href="/" className={Styles.logoContainer}>
                    <img
                        className={Styles.logo}
                        src={logo}
                        alt="Company Logo"
                    />
                </Navbar.Brand>

                <Navbar.Brand href="/order-status" className={Styles.statusLink}>Check Your Order status</Navbar.Brand>

                <div className={Styles.cartContainer}>
                    <a href="/cart" className={Styles.cartLink} aria-label={`Cart, ${cartCount} items`}>
                        <FaShoppingCart className={Styles.cartIcon} />
                        <span className={Styles.cartCount}>{cartCount}</span>
                    </a>
                </div>

            </Container>
        </Navbar>
    );
}

export default Navagation;
