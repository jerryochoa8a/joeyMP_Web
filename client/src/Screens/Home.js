import React, { useState, useEffect } from 'react';
import { FaSquareInstagram } from "react-icons/fa6";
// import shirtImg from '../images/angry-gorilla.jpg';
import Styles from './Home.module.css';
import Popup from './ItemPopup';
import axios from 'axios';
import { addToCart } from '../utils/cart';

function Home() {
    const [openPopup, setPopup] = useState(false);
    const [mainFeed, setMainFeed] = useState([]);// all the items created
    const [popupItem, setPopupItem] = useState([]);
    const [popupQuantity, setPopupQuantity] = useState(1);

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
    }, [])
    ////

    function popupInfo(ID) {
        // Get the info of one Item for the popup
        axios.get("/api/getItem/" + ID)
            .then(res => {
                console.log(res.data)
                setPopupItem(res.data[0]); // set data for popup
                setPopupQuantity(1);
                setPopup(true) // open popup
            })
            .catch(err => {
                console.log(err)
            })
    }


    return (
        <>
            <div className={Styles.NewArrivals_container}>
                <h3>Order today!</h3>
                <h3>DM us on Instagram or Place your order here.</h3>
                <a href='https://www.instagram.com/joeymealprep?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=='>
                    <FaSquareInstagram className={Styles.instagram} />
                </a>
                <p>Pay with zelle</p>

            </div>

            {/* Popup */}
            <div>
                <Popup isOpen={openPopup} onClose={() => setPopup(false)}>
                    {popupItem && (
                        <div className={Styles.popupDetails}>
                            <h2>{popupItem.name}</h2>
                            <p className={Styles.popupDescription}>{popupItem.description}</p>
                            <div className={Styles.popupFooter}>
                                <div className={Styles.popupPurchase}>
                                    <div className={Styles.popupPriceLabel}>Price<span>${(Number(popupItem.price) || 0).toFixed(2)}</span></div>
                                    <div className={Styles.popupQuantity} aria-label="Quantity to add">
                                        <button type="button" onClick={() => setPopupQuantity((quantity) => Math.max(1, quantity - 1))} aria-label="Decrease quantity">−</button>
                                        <span aria-live="polite">{popupQuantity}</span>
                                        <button type="button" onClick={() => setPopupQuantity((quantity) => quantity + 1)} aria-label="Increase quantity">+</button>
                                    </div>
                                </div>
                                <button className={Styles.buttonStyle} onClick={() => {
                                    addToCart(popupItem, popupQuantity);
                                    setPopup(false);
                                }}>Add {popupQuantity} to cart</button>
                            </div>
                            {/* <button className={Styles.buttonStyle} onClick={() => {
                                window.open("https://www.instagram.com/joeymealprep?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==");
                            }}>Order Now!</button> */}
                        </div>
                    )}
                </Popup>
            </div>
            {/* Popup */}


            <div className={Styles.item_container}>

                {(mainFeed.map((feed, idx) => (
                    <div className={Styles.item_Box}>
                        <div onClick={() => popupInfo(feed._id)} className={Styles.item_Img_box}>
                            <img src={feed.image} alt={feed.name} />
                        </div>
                        <div className={Styles.item_Info_box}>
                            <h3>{feed.name}</h3>
                        </div>
                    </div>
                )))}

            </div>

        </>
    )
}
export default Home;
