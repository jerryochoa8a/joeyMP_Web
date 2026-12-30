import React, { useState, useEffect } from 'react';
import Styles from './Admin.module.css';
import Popup from './ItemPopup';
import axios from 'axios'

function Admin() {

    const [name, setName] = useState('');
    const [imageFile, setImageFile] = useState();
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');

    const [openPopup, setPopup] = useState(false);
    const [mainFeed, setMainFeed] = useState([])// all the items created
    const [errors, setErrors] = useState("")
    const [activeTab, setActiveTab] = useState('items');
    const [orders, setOrders] = useState([]);
    const [orderError, setOrderError] = useState('');
    const [updatingOrder, setUpdatingOrder] = useState('');
    const [updatingPreparationOrder, setUpdatingPreparationOrder] = useState('');

    const getAdminHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

    // Gets all the items created to this page
    useEffect(() => {
        axios.get("/api/itemList")
            .then(res => {
                console.log(res.data)
                setMainFeed(res.data);
            })
            .catch(err => {
                console.log(err)
            })
        axios.get('/api/admin/orders', { headers: getAdminHeaders() })
            .then(res => setOrders(res.data))
            .catch(err => setOrderError(err.response?.data?.message || 'Could not load orders.'))
    }, [])
    ////


    // Make an Item
    const createItem = e => {
        e.preventDefault(); // Prevents form from submiting early
        const formData = new FormData();
        formData.append("name", name);
        formData.append("price", price);
        formData.append("description", description);
        formData.append("image", imageFile);

        if (name.trim() === '' || price === '' || description.trim() === '') {
            setErrors("Please fill out the item name, price, and description.")
        } else {
            setErrors("");

            axios.post('/api/appt/create', formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            .then(res => {
                console.log(res);
                window.location.reload(true)
            })
            .catch(err => {
                console.log(err)
                    setErrors(err.response?.data?.message || "Couldn't create the item. Please try again.");
            })
        }
    }


    //Delete
    const deleteItem = (item_ID) => {
        axios.delete('/api/item/' + item_ID + '/delete')
            .then(res => {
                console.log(res);
                // navigate('/')
                window.location.reload(true)
            })
            .catch(err => {
                console.log(err);
            })
    }
    ////

    const logout = () => {
        localStorage.removeItem("token");
        window.location.href = "/";
    };

    const updatePaymentStatus = async (order, isPaid) => {
        setUpdatingOrder(order._id);
        setOrderError('');
        try {
            const response = await axios.patch(`/api/admin/orders/${order._id}/payment`, { isPaid }, { headers: getAdminHeaders() });
            setOrders(current => current.map(item => item._id === order._id ? response.data : item));
        } catch (err) {
            setOrderError(err.response?.data?.message || 'Could not update payment status.');
        } finally {
            setUpdatingOrder('');
        }
    };

    const updatePreparationStatus = async (order, isPrepared) => {
        setUpdatingPreparationOrder(order._id);
        setOrderError('');
        try {
            const response = await axios.patch(`/api/admin/orders/${order._id}/prepared`, { isPrepared }, { headers: getAdminHeaders() });
            setOrders(current => current.map(item => item._id === order._id ? response.data : item));
        } catch (err) {
            setOrderError(err.response?.data?.message || 'Could not update preparation status.');
        } finally {
            setUpdatingPreparationOrder('');
        }
    };

    const cookingOrders = orders.filter(order => !order.isPrepared);
    const cookingTotals = Array.from(cookingOrders.reduce((totals, order) => {
        order.items.forEach(item => {
            const key = String(item.itemId || item.name);
            const current = totals.get(key) || { id: key, name: item.name, quantity: 0, orderIds: new Set() };
            current.quantity += Number(item.quantity) || 0;
            current.orderIds.add(order._id);
            totals.set(key, current);
        });
        return totals;
    }, new Map()).values()).map(item => ({ ...item, orderCount: item.orderIds.size }));

    return (
        <>
            <div className={Styles.admin_Box}>

                <button className={Styles.delete_button} onClick={() => logout()}>logout</button>


                <h3 className={Styles.admin_title}>Admin</h3>

                <div className={Styles.adminTabs} role="tablist" aria-label="Admin sections">
                    <button className={`${Styles.adminTab} ${activeTab === 'items' ? Styles.activeTab : ''}`} role="tab" aria-selected={activeTab === 'items'} onClick={() => setActiveTab('items')}>Items</button>
                    <button className={`${Styles.adminTab} ${activeTab === 'orders' ? Styles.activeTab : ''}`} role="tab" aria-selected={activeTab === 'orders'} onClick={() => setActiveTab('orders')}>Orders <span>{orders.length}</span></button>
                    <button className={`${Styles.adminTab} ${activeTab === 'cook' ? Styles.activeTab : ''}`} role="tab" aria-selected={activeTab === 'cook'} onClick={() => setActiveTab('cook')}>Cook <span>{cookingOrders.length}</span></button>
                </div>

                {activeTab === 'items' ? <>
                <button className={Styles.delete_button} onClick={() => setPopup(true)}>Create Item</button>

                <Popup isOpen={openPopup} onClose={() => setPopup(false)}>
                    <section className={Styles.createForm}>
                        <div className={Styles.formHeading}>
                            <span className={Styles.formEyebrow}>INVENTORY</span>
                            <h3>Create an item</h3>
                            <p>Add the details and a photo to list a new item.</p>
                        </div>
                        <form className={Styles.itemForm} onSubmit={createItem} encType="multipart/form-data">
                            <div className={Styles.formField}>
                                <label htmlFor="item-name">Item name</label>
                                <input id="item-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Classic tee" />
                            </div>
                            <div className={Styles.formField}>
                                <label htmlFor="item-price">Price</label>
                                <div className={Styles.priceInput}>
                                    <span aria-hidden="true">$</span>
                                    <input id="item-price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
                                </div>
                            </div>
                            <div className={Styles.formField}>
                                <label htmlFor="item-description">Description</label>
                                <textarea id="item-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What should customers know?" rows="4" />
                            </div>
                            <div className={Styles.formField}>
                                <label htmlFor="item-image">Item photo</label>
                                <input className={Styles.fileInput} id="item-image" type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
                                <span className={Styles.fieldHint}>{imageFile ? imageFile.name : "Choose an image file (optional)"}</span>
                            </div>
                            {errors && <p className={Styles.formError} role="alert">{errors}</p>}
                            <button className={Styles.submitButton} type="submit">Create item</button>
                        </form>
                    </section>
                </Popup>

                <table className={Styles.item_table}>
                    <thead className={Styles.item_table_head}>
                        <tr className={Styles.item_table_row}>
                            <th className={Styles.name_box}>Name</th>
                            <th className={Styles.price_box}>Price</th>
                            <th className={Styles.description_box}>Description</th>
                            <th className={Styles.actions_box}>Actions</th>
                        </tr>
                    </thead>
                    <tbody className={Styles.item_table_body}>
                        {mainFeed && mainFeed.length > 0 ? (
                            mainFeed.map((feed, idx) => (
                                <tr className={Styles.item_table_row} key={idx}>
                                    <td className={Styles.name_box}>{feed.name}</td>
                                    <td className={Styles.price_box}>${feed.price.toFixed(2)}</td>
                                    <td className={Styles.description_box}>{feed.description}</td>
                                    <td className={Styles.actions_box}>
                                        <button
                                            className={Styles.delete_button}
                                            onClick={() => deleteItem(feed._id)}
                                        >
                                            DELETE
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr className={Styles.item_table_row}>
                                <td className={Styles.no_data} colSpan="4">
                                    No data available
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
                </> : activeTab === 'orders' ? (
                    <section className={Styles.ordersPanel}>
                        <div className={Styles.ordersHeading}>
                            <div>
                                <p>ORDER MANAGEMENT</p>
                                <h4>Customer orders</h4>
                            </div>
                            <div className={Styles.orderHeadingActions}>
                                <span>{orders.filter(order => !order.isPaid).length} awaiting payment</span>
                                <button className={Styles.refreshOrders} type="button" onClick={() => {
                                    setOrderError('');
                                    axios.get('/api/admin/orders', { headers: getAdminHeaders() })
                                        .then(res => setOrders(res.data))
                                        .catch(err => setOrderError(err.response?.data?.message || 'Could not load orders.'));
                                }}>Refresh</button>
                            </div>
                        </div>
                        {orderError && <p className={Styles.orderError} role="alert">{orderError}</p>}
                        {orders.length ? <div className={Styles.orderList}>
                            {orders.map(order => (
                                <article className={Styles.adminOrder} key={order._id}>
                                    <div className={Styles.adminOrderTop}>
                                        <div>
                                            <strong>Order {order._id}</strong>
                                            <span>{new Date(order.createdAt).toLocaleString()}</span>
                                            <span>Customer: {order.customerName || 'Name not provided'}</span>
                                            <span>Customer phone: {order.phone}</span>
                                        </div>
                                        <div className={Styles.orderBadges}>
                                            <span className={`${Styles.paymentBadge} ${order.isPaid ? Styles.paidBadge : Styles.unpaidBadge}`}>
                                                {order.isPaid ? 'Paid' : 'Unpaid'}
                                            </span>
                                            <span className={`${Styles.paymentBadge} ${order.isPrepared ? Styles.preparedBadge : Styles.unpreparedBadge}`}>
                                                {order.isPrepared ? 'Prepared' : 'Not prepared'}
                                            </span>
                                        </div>
                                    </div>
                                    <ul className={Styles.adminOrderItems}>
                                        {order.items.map((item, index) => <li key={`${order._id}-${index}`}><span>{item.quantity} × {item.name}</span><strong>${(item.price * item.quantity).toFixed(2)}</strong></li>)}
                                    </ul>
                                    <div className={Styles.adminOrderBottom}>
                                        <strong>Total: ${Number(order.total).toFixed(2)}</strong>
                                        <div className={Styles.orderActions}>
                                            <button className={Styles.paymentButton} type="button" disabled={updatingOrder === order._id} onClick={() => updatePaymentStatus(order, !order.isPaid)}>
                                                {updatingOrder === order._id ? 'Saving…' : order.isPaid ? 'Mark unpaid' : 'Mark paid'}
                                            </button>
                                            <button className={order.isPrepared ? Styles.undoPreparedButton : Styles.paymentButton} type="button" disabled={updatingPreparationOrder === order._id} onClick={() => updatePreparationStatus(order, !order.isPrepared)}>
                                                {updatingPreparationOrder === order._id ? 'Saving…' : order.isPrepared ? 'Mark unprepared' : 'Mark prepared'}
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div> : !orderError && <p className={Styles.noOrders}>No orders have been placed yet.</p>}
                    </section>
                ) : (
                    <section className={Styles.ordersPanel}>
                        <div className={Styles.ordersHeading}>
                            <div>
                                <p>PREPARATION BOARD</p>
                                <h4>Items to make</h4>
                            </div>
                            <div className={Styles.orderHeadingActions}>
                                <span>{cookingOrders.length} open orders</span>
                                <button className={Styles.refreshOrders} type="button" onClick={() => {
                                    setOrderError('');
                                    axios.get('/api/admin/orders', { headers: getAdminHeaders() })
                                        .then(res => setOrders(res.data))
                                        .catch(err => setOrderError(err.response?.data?.message || 'Could not load orders.'));
                                }}>Refresh</button>
                            </div>
                        </div>
                        {orderError && <p className={Styles.orderError} role="alert">{orderError}</p>}
                        {cookingTotals.length ? <>
                            <div className={Styles.cookTotals}>
                                {cookingTotals.map(item => (
                                    <article className={Styles.cookTotalCard} key={item.id}>
                                        <span className={Styles.cookQuantity}>{item.quantity}</span>
                                        <h5>{item.name}</h5>
                                        <p>across {item.orderCount} {item.orderCount === 1 ? 'order' : 'orders'}</p>
                                    </article>
                                ))}
                            </div>
                            <h5 className={Styles.openOrdersTitle}>Open orders</h5>
                            <div className={Styles.orderList}>
                                {cookingOrders.map(order => (
                                    <article className={Styles.adminOrder} key={order._id}>
                                        <div className={Styles.adminOrderTop}>
                                            <div>
                                                <strong>Order {order._id}</strong>
                                                <span>{new Date(order.createdAt).toLocaleString()}</span>
                                                <span>Customer: {order.customerName || 'Name not provided'}</span>
                                                <span>Customer phone: {order.phone}</span>
                                            </div>
                                            <div className={Styles.orderBadges}>
                                                <span className={`${Styles.paymentBadge} ${order.isPaid ? Styles.paidBadge : Styles.unpaidBadge}`}>{order.isPaid ? 'Paid' : 'Unpaid'}</span>
                                                <span className={`${Styles.paymentBadge} ${order.isPrepared ? Styles.preparedBadge : Styles.unpreparedBadge}`}>{order.isPrepared ? 'Prepared' : 'Not prepared'}</span>
                                            </div>
                                        </div>
                                        <ul className={Styles.adminOrderItems}>
                                            {order.items.map((item, index) => <li key={`${order._id}-${index}`}><span>{item.quantity} × {item.name}</span></li>)}
                                        </ul>
                                        <div className={Styles.adminOrderBottom}>
                                            <span className={Styles.cookOrderNote}>Manage preparation status in the Orders tab.</span>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </> : !orderError && <p className={Styles.noOrders}>Everything is prepared. New orders will appear here.</p>}
                    </section>
                )}

            </div>
        </>
    )
}
export default Admin;
