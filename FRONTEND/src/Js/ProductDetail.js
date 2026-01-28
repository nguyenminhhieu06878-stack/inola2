document.addEventListener('DOMContentLoaded', function() {
    // Get elements
    const addToCartBtn = document.querySelector('.add-cart');
    const buyNowBtn = document.querySelector('.buy-now-full');
    const quantityInput = document.querySelector('input[type="number"]');
    const minusBtn = document.querySelector('.quantity-selector button:first-child');
    const plusBtn = document.querySelector('.quantity-selector button:last-child');

    // Quantity controls
    if (minusBtn && quantityInput) {
        minusBtn.addEventListener('click', function() {
            let currentValue = parseInt(quantityInput.value) || 1;
            if (currentValue > 1) {
                quantityInput.value = currentValue - 1;
            }
        });
    }

    if (plusBtn && quantityInput) {
        plusBtn.addEventListener('click', function() {
            let currentValue = parseInt(quantityInput.value) || 1;
            let maxValue = parseInt(quantityInput.max) || 999;
            if (currentValue < maxValue) {
                quantityInput.value = currentValue + 1;
            }
        });
    }

    // Add to cart button
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', function() {
            const quantity = parseInt(quantityInput?.value) || 1;
            addToCart(quantity);
        });
    }

    // Buy now button
    if (buyNowBtn) {
        buyNowBtn.addEventListener('click', function() {
            const quantity = parseInt(quantityInput?.value) || 1;
            buyNow(quantity);
        });
    }

    function addToCart(quantity) {
        // Get product info from page
        const productName = document.querySelector('.product-title')?.textContent || 'Sản phẩm';
        
        // Show success message
        showToast(`Đã thêm ${quantity} sản phẩm vào giỏ hàng! 🛒`);
        
        // Update cart count in header
        updateCartCount();
        
        // Save to localStorage (temporary solution until backend is connected)
        saveToLocalCart(quantity);
    }

    function buyNow(quantity) {
        // Add to cart first
        saveToLocalCart(quantity);
        
        // Show message
        showToast('Đang chuyển đến trang thanh toán... 🚀');
        
        // Redirect to checkout page after short delay
        setTimeout(function() {
            window.location.href = 'ShoppingCart.html';
        }, 1000);
    }

    function saveToLocalCart(quantity) {
        // Get current cart from localStorage
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        // Get product info
        const productName = document.querySelector('.product-title')?.textContent || 'Sản phẩm';
        const priceText = document.querySelector('.price')?.textContent || '0';
        const price = parseInt(priceText.replace(/[^\d]/g, ''));
        const image = document.querySelector('.main-image img')?.src || '';
        
        // Check if product already in cart
        const existingIndex = cart.findIndex(item => item.name === productName);
        
        if (existingIndex > -1) {
            cart[existingIndex].quantity += quantity;
        } else {
            cart.push({
                name: productName,
                price: price,
                quantity: quantity,
                image: image
            });
        }
        
        // Save back to localStorage
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        // Update cart badge
        const cartBadge = document.querySelector('.cart-icon .badge');
        if (cartBadge) {
            cartBadge.textContent = totalItems;
        }
    }

    function showToast(message) {
        // Create toast element
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4CAF50;
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
            font-size: 14px;
            font-weight: 500;
        `;
        
        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(400px);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
        
        // Add to page
        document.body.appendChild(toast);
        
        // Remove after 3 seconds
        setTimeout(function() {
            toast.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(function() {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    // Initialize cart count on page load
    updateCartCount();
});
