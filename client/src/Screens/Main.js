import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import AdminRoute from '../components/AdminRoute';
import 'bootstrap/dist/css/bootstrap.css';
import Navagation from './Navagation';
import Login from "./Login";
import Admin from './Admin';
import Home from './Home';
import Cart from './Cart';
import OrderStatus from './OrderStatus';


function Main() {
    return (
        <>
            <Router>
                <Navagation />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/order-status" element={<OrderStatus />} />

                    <Route path="/login" element={<Login />} />  {/* Login route */}
                    {/* Admin protected route */}
                    <Route
                        path="/admin"
                        element={
                            <AdminRoute>
                                <Admin />
                            </AdminRoute>
                        }
                    />
                </Routes>
            </Router>
        </>
    );
}

export default Main;
