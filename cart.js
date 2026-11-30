const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (cursorDot) {
        cursorDot.style.left = mouseX + 'px';
        cursorDot.style.top = mouseY + 'px';
    }
});

function animateRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    if (cursorRing) {
        cursorRing.style.left = ringX + 'px';
        cursorRing.style.top = ringY + 'px';
    }
    requestAnimationFrame(animateRing);
}
animateRing();

function attachCursorHover(el) {
    el.addEventListener('mouseenter', () => {
        if (cursorRing) cursorRing.classList.add('hover');
        if (cursorDot) cursorDot.classList.add('hover');
    });
    el.addEventListener('mouseleave', () => {
        if (cursorRing) cursorRing.classList.remove('hover');
        if (cursorDot) cursorDot.classList.remove('hover');
    });
}

document.querySelectorAll('a, button, input').forEach(el => attachCursorHover(el));
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const root = document.documentElement;

const savedTheme = localStorage.getItem('theme') || 'dark';
root.setAttribute('data-theme', savedTheme);
if (themeIcon) themeIcon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const currentTheme = root.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', newTheme);
        themeIcon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        localStorage.setItem('theme', newTheme);
    });
}
const cartParticles = document.getElementById('cartParticles');
if (cartParticles) {
    for (let i = 0; i < 25; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        particle.style.left = Math.random() * 100 + '%';
        const size = Math.random() * 4 + 2;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        particle.style.animationDelay = (Math.random() * 15) + 's';
        cartParticles.appendChild(particle);
    }
}
const availableCoupons = {
    'WELCOME10': { discount: 10, type: 'percentage', minAmount: 0, description: '10% off entire order' },
    'VOGUE20': { discount: 20, type: 'percentage', minAmount: 20000, description: '20% off on orders above LKR 20,000' },
    'FREESHIP': { discount: 1500, type: 'shipping', minAmount: 0, description: 'Free shipping' },
    'SAVE500': { discount: 500, type: 'fixed', minAmount: 5000, description: 'LKR 500 off on orders above LKR 5,000' },
    'LUXURY30': { discount: 30, type: 'percentage', minAmount: 30000, description: '30% off on orders above LKR 30,000' }
};


let cart = JSON.parse(localStorage.getItem('velvetVogueCart') || '[]');
let appliedCoupon = JSON.parse(localStorage.getItem('appliedCoupon') || 'null');
const SHIPPING_COST = 1500;
const FREE_SHIPPING_THRESHOLD = 15000;
const TAX_RATE = 0.05; // 5%

function loadCart() {
    const cartItemsList = document.getElementById('cartItemsList');
    const emptyCart = document.getElementById('emptyCart');
    const continueLink = document.getElementById('continueLink');
    const orderSummary = document.getElementById('orderSummary');
    const clearCartBtn = document.getElementById('clearCartBtn');
    const shippingBar = document.getElementById('shippingBar');
    
    if (cart.length === 0) {
        cartItemsList.style.display = 'none';
        emptyCart.style.display = 'block';
        continueLink.style.display = 'none';
        orderSummary.style.display = 'none';
        clearCartBtn.style.display = 'none';
        shippingBar.style.display = 'none';
        updateCartCount();
        return;
    }
    
    cartItemsList.style.display = 'flex';
    emptyCart.style.display = 'none';
    continueLink.style.display = 'inline-flex';
    orderSummary.style.display = 'block';
    clearCartBtn.style.display = 'flex';
    shippingBar.style.display = 'block';
    
    cartItemsList.innerHTML = '';
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        
        const itemHTML = `
            <div class="cart-item" data-index="${index}">
                <div class="item-image" style="background-image: url('${item.image}')"></div>
                
                <div class="item-details">
                    <div class="item-info-top">
                        <p class="item-category">${item.category || 'Luxury'}</p>
                        <h3 class="item-name">${item.name}</h3>
                        <div class="item-variants">
                            <span class="variant-tag">
                                <span class="color-dot" style="background: ${getColorCode(item.color)}"></span>
                                <strong>Color:</strong> ${item.color}
                            </span>
                            <span class="variant-tag">
                                <strong>Size:</strong> ${item.size}
                            </span>
                        </div>
                        <p class="item-price">LKR ${item.price.toLocaleString('en-IN')} <span style="color: var(--text-dim); font-size: 12px; font-weight: 400;">per item</span></p>
                    </div>
                    
                    <div class="item-info-bottom">
                        <div class="quantity-selector">
                            <button class="qty-btn qty-minus" data-index="${index}" ${item.quantity <= 1 ? 'disabled' : ''}>
                                <i class="fas fa-minus"></i>
                            </button>
                            <input type="number" class="qty-input" value="${item.quantity}" min="1" max="20" readonly data-index="${index}">
                            <button class="qty-btn qty-plus" data-index="${index}">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                        <p class="item-total">LKR ${itemTotal.toLocaleString('en-IN')}</p>
                    </div>
                </div>
                
                <div class="item-actions">
                    <button class="item-action-btn wishlist-btn" data-index="${index}" title="Move to Wishlist">
                        <i class="far fa-heart"></i>
                    </button>
                    <button class="item-action-btn remove-btn" data-index="${index}" title="Remove Item">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        `;
        
        cartItemsList.innerHTML += itemHTML;
    });
    
    // Attach event listeners
    attachCartEventListeners();
    
    // Update calculations
    updateSummary();
    updateCartCount();
    updateShippingBar();
    
    console.log('✅ Cart loaded:', cart.length, 'items');
}

function getColorCode(colorName) {
    const colorMap = {
        'Midnight Black': '#000',
        'Navy Blue': '#1a237e',
        'Charcoal Gray': '#37474f',
        'Burgundy': '#6a1b1a',
        'Rose Pink': '#ff4d94',
        'Deep Wine': '#722f37',
        'Royal Purple': '#4a148c',
        'Jet Black': '#000',
        'Charcoal': '#37474f',
        'Navy': '#1a237e',
        'Rich Black': '#000',
        'Rose Gold': '#e8b4b8',
        'Wine Red': '#6a1b1a',
        'Champagne': '#f7e7ce',
        'Ivory White': '#fffff0',
        'Blush Pink': '#ffc0cb',
        'Classic Black': '#000',
        'Midnight Blue': '#191970',
        'Blossom Pink': '#ff4d94',
        'White': '#fff',
        'Peach': '#ffdab9',
        'Yellow Gold': '#d4af37',
        'White Gold': '#e8e8e8',
        'Ocean Blue': '#2980b9',
        'Sky Blue': '#87ceeb',
        'Scarlet Red': '#c0392b',
        'Pearl White': '#f0f0f0',
        'Off White': '#faf0e6',
        'Light Blue': '#add8e6',
        'Onyx Black': '#000',
        'Midnight Navy': '#191970'
    };
    return colorMap[colorName] || '#ff4d94';
}

function attachCartEventListeners() {
    // Quantity plus buttons
    document.querySelectorAll('.qty-plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            increaseQuantity(index);
        });
        attachCursorHover(btn);
    });
    
    // Quantity minus buttons
    document.querySelectorAll('.qty-minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            decreaseQuantity(index);
        });
        attachCursorHover(btn);
    });
    
    // Remove buttons
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            removeItem(index);
        });
        attachCursorHover(btn);
    });
    
    // Wishlist buttons
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            moveToWishlist(index);
        });
        attachCursorHover(btn);
    });
}
function increaseQuantity(index) {
    if (cart[index].quantity < 20) {
        cart[index].quantity++;
        saveCart();
        loadCart();
    } else {
        showNotification('Maximum quantity reached!', 'error');
    }
}

function decreaseQuantity(index) {
    if (cart[index].quantity > 1) {
        cart[index].quantity--;
        saveCart();
        loadCart();
    }
}

function removeItem(index) {
    const itemName = cart[index].name;
    const itemEl = document.querySelector(`.cart-item[data-index="${index}"]`);
    
    if (itemEl) {
        itemEl.classList.add('removing');
        setTimeout(() => {
            cart.splice(index, 1);
            saveCart();
            loadCart();
            showNotification(`${itemName} removed from cart`, 'success');
        }, 400);
    }
}

function moveToWishlist(index) {
    const item = cart[index];
    let wishlist = JSON.parse(localStorage.getItem('velvetVogueWishlist') || '[]');
    
    if (!wishlist.includes(item.id)) {
        wishlist.push(item.id);
        localStorage.setItem('velvetVogueWishlist', JSON.stringify(wishlist));
    }
    
    removeItem(index);
    showNotification(`${item.name} moved to wishlist!`, 'success');
}

const clearCartBtn = document.getElementById('clearCartBtn');
if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
        if (cart.length === 0) return;
        
        if (confirm('Are you sure you want to clear your cart?')) {
            cart = [];
            appliedCoupon = null;
            localStorage.removeItem('appliedCoupon');
            saveCart();
            loadCart();
            showNotification('Cart cleared successfully', 'success');
        }
    });
}
function updateSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    let shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    let discount = 0;
    let discountLabel = '';
    
    // Apply coupon
    if (appliedCoupon) {
        const coupon = availableCoupons[appliedCoupon];
        if (coupon && subtotal >= coupon.minAmount) {
            if (coupon.type === 'percentage') {
                discount = Math.floor(subtotal * (coupon.discount / 100));
            } else if (coupon.type === 'fixed') {
                discount = coupon.discount;
            } else if (coupon.type === 'shipping') {
                shipping = 0;
                discount = SHIPPING_COST;
            }
            discountLabel = appliedCoupon;
        } else {
            appliedCoupon = null;
            localStorage.removeItem('appliedCoupon');
        }
    }
    
    const tax = Math.floor((subtotal - discount) * TAX_RATE);
    const total = subtotal + shipping - discount + tax;
    
    // Update UI
    document.getElementById('subtotal').textContent = subtotal.toLocaleString('en-IN');
    document.getElementById('summaryItemCount').textContent = itemCount;
    document.getElementById('itemsCount').textContent = itemCount;
    document.getElementById('shippingValue').textContent = shipping === 0 ? 'FREE' : `LKR ${shipping.toLocaleString('en-IN')}`;
    document.getElementById('taxAmount').textContent = tax.toLocaleString('en-IN');
    document.getElementById('totalAmount').textContent = total.toLocaleString('en-IN');
    
    // Discount display
    const discountRow = document.getElementById('discountRow');
    if (discount > 0) {
        discountRow.style.display = 'flex';
        document.getElementById('discountAmount').textContent = discount.toLocaleString('en-IN');
        document.getElementById('couponAppliedCode').textContent = discountLabel;
    } else {
        discountRow.style.display = 'none';
    }
    
    // Shipping color update
    if (shipping === 0) {
        document.getElementById('shippingValue').style.color = 'var(--success)';
    } else {
        document.getElementById('shippingValue').style.color = 'var(--text)';
    }
}

function updateShippingBar() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const progress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
    const remaining = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);
    
    document.getElementById('shippingProgress').style.width = progress + '%';
    
    if (remaining > 0) {
        document.getElementById('shippingMessage').textContent = 
            `Add LKR ${remaining.toLocaleString('en-IN')} more for FREE shipping! 🚚`;
    } else {
        document.getElementById('shippingMessage').innerHTML = 
            `🎉 <strong>Congratulations!</strong> You've unlocked FREE shipping!`;
    }
}
const applyCouponBtn = document.getElementById('applyCouponBtn');
if (applyCouponBtn) {
    applyCouponBtn.addEventListener('click', () => {
        applyCoupon();
    });
}

const couponInput = document.getElementById('couponInput');
if (couponInput) {
    couponInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') applyCoupon();
    });
}

function applyCoupon() {
    const couponInput = document.getElementById('couponInput');
    const couponMessage = document.getElementById('couponMessage');
    const code = couponInput.value.trim().toUpperCase();
    
    if (!code) {
        couponMessage.textContent = '⚠️ Please enter a coupon code';
        couponMessage.className = 'coupon-message error';
        return;
    }
    
    const coupon = availableCoupons[code];
    
    if (!coupon) {
        couponMessage.textContent = '❌ Invalid coupon code';
        couponMessage.className = 'coupon-message error';
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    if (subtotal < coupon.minAmount) {
        couponMessage.textContent = `⚠️ Minimum order LKR ${coupon.minAmount.toLocaleString('en-IN')} required`;
        couponMessage.className = 'coupon-message error';
        return;
    }
    
    appliedCoupon = code;
    localStorage.setItem('appliedCoupon', JSON.stringify(appliedCoupon));
    couponMessage.textContent = `✅ ${coupon.description} applied!`;
    couponMessage.className = 'coupon-message success';
    couponInput.value = '';
    updateSummary();
    showNotification(`Coupon ${code} applied successfully!`, 'success');
}

const checkoutBtn = document.getElementById('checkoutBtn');
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showNotification('Your cart is empty!', 'error');
            return;
        }

        if (appliedCoupon) {
            localStorage.setItem('appliedCoupon', JSON.stringify(appliedCoupon));
        }
        
        const total = document.getElementById('totalAmount').textContent;
        showNotification(`Proceeding to checkout... Total: LKR ${total}`, 'success');
        
        setTimeout(() => {
            window.location.href = 'checkout.html';
        }, 1000);
    });
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) cartCountEl.textContent = count;
    localStorage.setItem('cartCount', count);
}

function saveCart() {
    localStorage.setItem('velvetVogueCart', JSON.stringify(cart));
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('cartNotification');
    const notifTitle = document.getElementById('notifTitle');
    const notifText = document.getElementById('notifText');
    
    if (!notification) return;
    
    notification.className = 'cart-notification';
    if (type === 'error') {
        notification.classList.add('error');
        notifTitle.textContent = 'Error!';
        notification.querySelector('i').className = 'fas fa-exclamation-circle';
    } else {
        notifTitle.textContent = 'Success!';
        notification.querySelector('i').className = 'fas fa-check-circle';
    }
    
    notifText.textContent = message;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function loadRecommendedProducts() {
    // Simple recommended products 
    const recommendedProducts = [
        { id: 1, name: 'Midnight Prestige Suit', price: 24999, image: './products/product_1/img_1.jpg' },
        { id: 5, name: 'Ivory Silk Dress', price: 19999, image: './products/product_5/img_1.jpg' },
        { id: 8, name: 'Gold Cascade Necklace', price: 12999, image: './products/product_8/img_1.jpg' },
        { id: 4, name: 'Velvet Luxe Handbag', price: 15999, image: './products/product_4/img_1.jpg' }
    ];
    
    const grid = document.getElementById('recommendedGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    recommendedProducts.forEach(product => {
        const card = document.createElement('div');
        card.className = 'recommended-card';
        card.innerHTML = `
            <div class="recommended-img" style="background-image: url('${product.image}')"></div>
            <div class="recommended-info">
                <h3>${product.name}</h3>
                <p class="price">LKR ${product.price.toLocaleString('en-IN')}</p>
            </div>
        `;
        card.onclick = () => window.location.href = `product-details.html?id=${product.id}`;
        attachCursorHover(card);
        grid.appendChild(card);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Cart Page Loading...');
    loadCart();
    loadRecommendedProducts();
    console.log('✨ Velvet Vogue Cart Loaded');
});