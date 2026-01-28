document.addEventListener('DOMContentLoaded', function() {
    // Load cart from localStorage
    loadCart();
    
    // Select all checkbox
    const selectAllCheckbox = document.getElementById('select-all-checkbox');
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
            const itemCheckboxes = document.querySelectorAll('.item-checkbox');
            itemCheckboxes.forEach(checkbox => {
                checkbox.checked = this.checked;
            });
            updateSummary();
        });
    }
    
    // Individual item checkboxes
    document.addEventListener('change', function(e) {
        if (e.target.classList.contains('item-checkbox')) {
            updateSummary();
            updateSelectAllCheckbox();
        }
    });
    
    // Quantity buttons
    document.addEventListener('click', function(e) {
        // Plus button
        if (e.target.closest('.plus-btn')) {
            const card = e.target.closest('.cart-item-card');
            const input = card.querySelector('.qty-input');
            const currentValue = parseInt(input.value) || 1;
            input.value = currentValue + 1;
            updateItemTotal(card);
            updateSummary();
            saveCart();
        }
        
        // Minus button
        if (e.target.closest('.minus-btn')) {
            const card = e.target.closest('.cart-item-card');
            const input = card.querySelector('.qty-input');
            const currentValue = parseInt(input.value) || 1;
            if (currentValue > 1) {
                input.value = currentValue - 1;
                updateItemTotal(card);
                updateSummary();
                saveCart();
            }
        }
        
        // Remove button
        if (e.target.closest('.remove-item-btn')) {
            const card = e.target.closest('.cart-item-card');
            removeItem(card);
        }
    });
    
    // Quantity input change
    document.addEventListener('input', function(e) {
        if (e.target.classList.contains('qty-input')) {
            const card = e.target.closest('.cart-item-card');
            let value = parseInt(e.target.value) || 1;
            if (value < 1) value = 1;
            e.target.value = value;
            updateItemTotal(card);
            updateSummary();
            saveCart();
        }
    });
    
    // Apply voucher button
    const applyVoucherBtn = document.querySelector('.apply-voucher-btn');
    if (applyVoucherBtn) {
        applyVoucherBtn.addEventListener('click', function() {
            const voucherInput = document.querySelector('.voucher-input');
            const code = voucherInput.value.trim().toUpperCase();
            
            if (!code) {
                showToast('Vui lòng nhập mã giảm giá!', 'warning');
                return;
            }
            
            applyVoucher(code);
        });
    }
    
    function loadCart() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        if (cart.length === 0) {
            showEmptyCart();
            return;
        }
        
        const cartItemsSection = document.querySelector('.cart-items-section');
        const existingCards = cartItemsSection.querySelectorAll('.cart-item-card');
        
        // Remove existing cards
        existingCards.forEach(card => card.remove());
        
        // Add items from localStorage
        cart.forEach((item, index) => {
            const card = createCartItemCard(item, index);
            cartItemsSection.appendChild(card);
        });
        
        updateSummary();
    }
    
    function createCartItemCard(item, index) {
        const card = document.createElement('div');
        card.className = 'cart-item-card';
        card.dataset.index = index;
        
        card.innerHTML = `
            <input type="checkbox" class="item-checkbox" checked>
            <div class="item-image">
                <img src="${item.image || '../../../Source/Image/Product/default.jpg'}" alt="${item.name}">
            </div>
            <div class="item-details">
                <h3 class="item-title">${item.name}</h3>
                <span class="item-status status-available">Còn hàng</span>
            </div>
            <div class="item-price-quantity">
                <span class="item-price">${formatPrice(item.price)}</span>
                <div class="quantity-selector">
                    <button class="qty-btn minus-btn"><i class="fa-solid fa-minus"></i></button>
                    <input type="number" value="${item.quantity}" min="1" class="qty-input">
                    <button class="qty-btn plus-btn"><i class="fa-solid fa-plus"></i></button>
                </div>
            </div>
            <button class="remove-item-btn"><i class="fa-solid fa-trash-can"></i> Xóa</button>
        `;
        
        return card;
    }
    
    function showEmptyCart() {
        const cartItemsSection = document.querySelector('.cart-items-section');
        cartItemsSection.innerHTML = `
            <div class="continue-shopping">
                <a href="HomePageAfter.html"><i class="fa-solid fa-arrow-left"></i> Tiếp tục mua sắm</a>
            </div>
            <div style="text-align: center; padding: 60px 20px;">
                <i class="fa-solid fa-cart-shopping" style="font-size: 80px; color: #ddd; margin-bottom: 20px;"></i>
                <h2 style="color: #666; margin-bottom: 10px;">Giỏ hàng trống</h2>
                <p style="color: #999; margin-bottom: 30px;">Hãy thêm sản phẩm vào giỏ hàng để tiếp tục mua sắm!</p>
                <a href="HomePageAfter.html" style="display: inline-block; padding: 12px 30px; background: #6c5ce7; color: white; text-decoration: none; border-radius: 8px;">
                    Khám phá sản phẩm
                </a>
            </div>
        `;
        
        // Update summary to show 0
        document.querySelector('.summary-details').innerHTML = `
            <div class="summary-row">
                <span>Tạm tính (0 sản phẩm)</span>
                <span>0₫</span>
            </div>
            <div class="summary-row">
                <span>Phí vận chuyển</span>
                <span>0₫</span>
            </div>
            <div class="summary-row">
                <span>Giảm giá</span>
                <span class="discount-amount">-0₫</span>
            </div>
            <div class="summary-row">
                <span>Thuế (VAT)</span>
                <span>0₫</span>
            </div>
            <div class="summary-total-row">
                <span>Tổng cộng</span>
                <span class="final-total">0₫</span>
            </div>
        `;
    }
    
    function removeItem(card) {
        const index = parseInt(card.dataset.index);
        
        // Show confirmation
        if (!confirm('Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?')) {
            return;
        }
        
        // Remove from localStorage
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        cart.splice(index, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Animate and remove
        card.style.transition = 'all 0.3s ease';
        card.style.opacity = '0';
        card.style.transform = 'translateX(-100%)';
        
        setTimeout(() => {
            card.remove();
            loadCart(); // Reload to update indices
            showToast('Đã xóa sản phẩm khỏi giỏ hàng!', 'success');
        }, 300);
    }
    
    function updateItemTotal(card) {
        const priceText = card.querySelector('.item-price').textContent;
        const price = parseInt(priceText.replace(/[^\d]/g, ''));
        const quantity = parseInt(card.querySelector('.qty-input').value) || 1;
        
        // Update in localStorage
        const index = parseInt(card.dataset.index);
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        if (cart[index]) {
            cart[index].quantity = quantity;
            localStorage.setItem('cart', JSON.stringify(cart));
        }
    }
    
    function updateSummary() {
        const checkedItems = document.querySelectorAll('.item-checkbox:checked');
        let subtotal = 0;
        let totalItems = 0;
        
        checkedItems.forEach(checkbox => {
            const card = checkbox.closest('.cart-item-card');
            const priceText = card.querySelector('.item-price').textContent;
            const price = parseInt(priceText.replace(/[^\d]/g, ''));
            const quantity = parseInt(card.querySelector('.qty-input').value) || 1;
            
            subtotal += price * quantity;
            totalItems += quantity;
        });
        
        // Calculate shipping (free if > 500k)
        const shipping = subtotal >= 500000 ? 0 : 30000;
        
        // Get discount
        const discountAmount = parseInt(document.querySelector('.discount-amount').textContent.replace(/[^\d]/g, '')) || 0;
        
        // Calculate VAT (10%)
        const vat = Math.round((subtotal - discountAmount) * 0.1);
        
        // Calculate total
        const total = subtotal + shipping - discountAmount + vat;
        
        // Update UI
        document.querySelector('.summary-details').innerHTML = `
            <div class="summary-row">
                <span>Tạm tính (${totalItems} sản phẩm)</span>
                <span>${formatPrice(subtotal)}</span>
            </div>
            <div class="summary-row">
                <span>Phí vận chuyển</span>
                <span>${shipping === 0 ? 'Miễn phí' : formatPrice(shipping)}</span>
            </div>
            <div class="summary-row">
                <span>Giảm giá</span>
                <span class="discount-amount">-${formatPrice(discountAmount)}</span>
            </div>
            <div class="summary-row">
                <span>Thuế (VAT)</span>
                <span>${formatPrice(vat)}</span>
            </div>
            <div class="summary-total-row">
                <span>Tổng cộng</span>
                <span class="final-total">${formatPrice(total)}</span>
            </div>
        `;
        
        // Update select all label
        const selectAllLabel = document.querySelector('label[for="select-all-checkbox"]');
        if (selectAllLabel) {
            const totalCartItems = document.querySelectorAll('.cart-item-card').length;
            selectAllLabel.textContent = `Chọn tất cả (${totalCartItems} sản phẩm)`;
        }
    }
    
    function updateSelectAllCheckbox() {
        const selectAllCheckbox = document.getElementById('select-all-checkbox');
        const itemCheckboxes = document.querySelectorAll('.item-checkbox');
        const checkedCount = document.querySelectorAll('.item-checkbox:checked').length;
        
        if (selectAllCheckbox) {
            selectAllCheckbox.checked = checkedCount === itemCheckboxes.length && itemCheckboxes.length > 0;
        }
    }
    
    function applyVoucher(code) {
        // Sample voucher codes
        const vouchers = {
            'INOLA10': { discount: 0.1, type: 'percent', name: '10% off' },
            'INOLA50K': { discount: 50000, type: 'fixed', name: '50K off' },
            'FREESHIP': { discount: 30000, type: 'shipping', name: 'Free shipping' }
        };
        
        if (vouchers[code]) {
            const voucher = vouchers[code];
            const checkedItems = document.querySelectorAll('.item-checkbox:checked');
            let subtotal = 0;
            
            checkedItems.forEach(checkbox => {
                const card = checkbox.closest('.cart-item-card');
                const priceText = card.querySelector('.item-price').textContent;
                const price = parseInt(priceText.replace(/[^\d]/g, ''));
                const quantity = parseInt(card.querySelector('.qty-input').value) || 1;
                subtotal += price * quantity;
            });
            
            let discountAmount = 0;
            if (voucher.type === 'percent') {
                discountAmount = Math.round(subtotal * voucher.discount);
            } else {
                discountAmount = voucher.discount;
            }
            
            document.querySelector('.discount-amount').textContent = `-${formatPrice(discountAmount)}`;
            updateSummary();
            showToast(`Áp dụng mã giảm giá thành công! ${voucher.name}`, 'success');
        } else {
            showToast('Mã giảm giá không hợp lệ!', 'error');
        }
    }
    
    function saveCart() {
        const cart = [];
        const cards = document.querySelectorAll('.cart-item-card');
        
        cards.forEach(card => {
            const name = card.querySelector('.item-title').textContent;
            const priceText = card.querySelector('.item-price').textContent;
            const price = parseInt(priceText.replace(/[^\d]/g, ''));
            const quantity = parseInt(card.querySelector('.qty-input').value) || 1;
            const image = card.querySelector('.item-image img').src;
            
            cart.push({ name, price, quantity, image });
        });
        
        localStorage.setItem('cart', JSON.stringify(cart));
    }
    
    function formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    }
    
    function showToast(message, type = 'info') {
        const colors = {
            success: '#4CAF50',
            error: '#f44336',
            warning: '#ff9800',
            info: '#2196F3'
        };
        
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type]};
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
            font-size: 14px;
            font-weight: 500;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
});
