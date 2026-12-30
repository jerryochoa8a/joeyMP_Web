const mongoose = require('mongoose');
const Order = require('../models/order.models');
const { Item } = require('../models/item.models');
const { requireAdmin } = require('../middleware/orderAuth');

function normalizePhone(value) {
    return String(value || '').replace(/\D/g, '');
}

function phoneVariants(phone) {
    if (phone.length === 10) return [phone, `1${phone}`];
    if (phone.length === 11 && phone.startsWith('1')) return [phone, phone.slice(1)];
    return [phone];
}

module.exports = function (app) {
    app.post('/api/orders', async (req, res) => {
        try {
            const phone = normalizePhone(req.body.phone);
            const customerName = String(req.body.customerName || '').trim();
            const submittedItems = Array.isArray(req.body.items) ? req.body.items : [];
            if (!customerName || customerName.length > 100) {
                return res.status(400).json({ message: 'Enter your name (up to 100 characters).' });
            }
            if (phone.length < 10 || phone.length > 15) {
                return res.status(400).json({ message: 'Enter a valid phone number.' });
            }
            if (!submittedItems.length || submittedItems.length > 50) {
                return res.status(400).json({ message: 'Your cart is empty or contains too many items.' });
            }

            const quantities = new Map();
            for (const entry of submittedItems) {
                const id = String(entry.id || '');
                const quantity = Number(entry.quantity);
                if (!mongoose.Types.ObjectId.isValid(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
                    return res.status(400).json({ message: 'One or more cart items are invalid.' });
                }
                quantities.set(id, (quantities.get(id) || 0) + quantity);
            }

            const products = await Item.find({ _id: { $in: [...quantities.keys()] } });
            if (products.length !== quantities.size) {
                return res.status(400).json({ message: 'Some items are no longer available. Please refresh your cart.' });
            }

            const items = products.map((product) => ({
                itemId: product._id,
                name: product.name,
                price: Number(product.price),
                image: product.image || '',
                quantity: quantities.get(String(product._id)),
            }));
            const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
            const order = await Order.create({ customerName, phone, items, total });
            return res.status(201).json({ orderId: order._id, total: order.total, isPaid: order.isPaid });
        } catch (error) {
            console.error('Could not create order:', error);
            return res.status(500).json({ message: 'Could not place your order right now.' });
        }
    });

    app.get('/api/orders/status', async (req, res) => {
        const phone = normalizePhone(req.query.phone);
        if (phone.length < 10 || phone.length > 15) {
            return res.status(400).json({ message: 'Enter the phone number used for the order.' });
        }
        try {
            const orders = await Order.find({ phone: { $in: phoneVariants(phone) } }).sort({ createdAt: -1 }).limit(20).select('items.name items.quantity total isPaid isPrepared createdAt');
            return res.json(orders);
        } catch (error) {
            console.error('Could not look up order status:', error);
            return res.status(500).json({ message: 'Could not look up orders right now.' });
        }
    });

    app.get('/api/admin/orders', requireAdmin, async (req, res) => {
        try {
            const orders = await Order.find({}).sort({ createdAt: -1 }).limit(200);
            return res.json(orders);
        } catch (error) {
            console.error('Could not load admin orders:', error);
            return res.status(500).json({ message: 'Could not load orders right now.' });
        }
    });

    app.patch('/api/admin/orders/:id/payment', requireAdmin, async (req, res) => {
        if (typeof req.body.isPaid !== 'boolean') {
            return res.status(400).json({ message: 'Payment status must be true or false.' });
        }
        try {
            const order = await Order.findByIdAndUpdate(req.params.id, { isPaid: req.body.isPaid }, { new: true, runValidators: true });
            if (!order) return res.sendStatus(404);
            return res.json(order);
        } catch (error) {
            console.error('Could not update payment status:', error);
            return res.status(500).json({ message: 'Could not update payment status.' });
        }
    });

    app.patch('/api/admin/orders/:id/prepared', requireAdmin, async (req, res) => {
        if (typeof req.body.isPrepared !== 'boolean') {
            return res.status(400).json({ message: 'Preparation status must be true or false.' });
        }
        try {
            const order = await Order.findByIdAndUpdate(req.params.id, { isPrepared: req.body.isPrepared }, { new: true, runValidators: true });
            if (!order) return res.sendStatus(404);
            return res.json(order);
        } catch (error) {
            console.error('Could not update preparation status:', error);
            return res.status(500).json({ message: 'Could not update preparation status.' });
        }
    });
};
