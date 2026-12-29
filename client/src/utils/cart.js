const CART_KEY = 'shoppingCart';

export function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

export function getCartCount() {
  return getCart().reduce((total, item) => total + (Number(item.quantity) || 0), 0);
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event('cartUpdated'));
}

export function addToCart(item) {
  const cart = getCart();
  const existingItem = cart.find((cartItem) => cartItem.id === item._id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: item._id,
      name: item.name,
      price: Number(item.price) || 0,
      image: item.image,
      quantity: 1,
    });
  }

  saveCart(cart);
}

export function removeFromCart(id) {
  saveCart(getCart().filter((item) => item.id !== id));
}

export function setCartQuantity(id, quantity) {
  const nextQuantity = Number(quantity);
  const cart = getCart();

  if (!Number.isFinite(nextQuantity) || nextQuantity < 1) {
    removeFromCart(id);
    return;
  }

  saveCart(cart.map((item) => (
    item.id === id ? { ...item, quantity: Math.floor(nextQuantity) } : item
  )));
}

export function clearCart() {
  saveCart([]);
}
