document.addEventListener('DOMContentLoaded', function() {
    // Load order data from localStorage
    loadOrderData();
    
    // Place order button
    const placeOrderBtn = document.querySelector('.btn-confirm');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', function() {
            placeOrder();
        });
    }
    
    // Apply voucher button
    const applyVoucherBtn = document.querySelector('.voucher-box button');
    if (applyVoucherBtn) {
        applyVoucherBtn.addEventListener('click', function() {
            const voucherInput = document.querySelector('.voucher-box input');
            const code = voucherInput.value.trim().toUpperCase();
            
            if (!code) {
                showToast('Vui lòng nhập mã giảm giá!', 'warning');
                return;
            }
            
            applyVoucher(code);
        });
    }
    
    // Payment method selection
    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            updatePaymentMethod();
        });
    });
    
    function loadOrderData() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        if (cart.length === 0) {
            showToast('Giỏ hàng trống! Đang chuyển về trang chủ...', 'warning');
            setTimeout(() => {
                window.location.href = 'HomePageAfter.html';
            }, 2000);
            return;
        }
        
        // Update items section
        const checkoutItems = document.querySelector('.checkout-items');
        if (checkoutItems) {
            checkoutItems.innerHTML = '';
            
            cart.forEach(item => {
                const itemElement = createOrderItem(item);
                checkoutItems.appendChild(itemElement);
            });
        }
        
        // Update item count
        const itemCountElement = document.querySelector('.card-title');
        if (itemCountElement && itemCountElement.textContent.includes('Kiểm tra sản phẩm')) {
            itemCountElement.textContent = `Kiểm tra sản phẩm (${cart.length})`;
        }
        
        // Calculate and update summary
        updateOrderSummary();
    }
    
    function createOrderItem(item) {
        const div = document.createElement('div');
        div.className = 'item-mini';
        
        div.innerHTML = `
            <img src="${item.image || '../../../Source/Image/Product/default.jpg'}" alt="${item.name}">
            <div class="info">
                <h4>${item.name}</h4>
                <div class="qty-price">x${item.quantity} <span>${formatPrice(item.price * item.quantity)}</span></div>
            </div>
        `;
        
        return div;
    }
    
    function updateOrderSummary() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        // Calculate totals
        let subtotal = 0;
        cart.forEach(item => {
            subtotal += item.price * item.quantity;
        });
        
        // Shipping (free if > 500k)
        const shipping = subtotal >= 500000 ? 0 : 30000;
        
        // Get discount from voucher
        const discountAmount = parseInt(localStorage.getItem('orderDiscount') || '0');
        
        // VAT (10%)
        const vat = Math.round((subtotal - discountAmount) * 0.1);
        
        // Total
        const total = subtotal + shipping - discountAmount + vat;
        
        // Update UI
        const summarySection = document.querySelector('.summary-section');
        if (summarySection) {
            summarySection.innerHTML = `
                <div class="sum-row">
                    <span>Tổng tiền hàng</span>
                    <span>${formatPrice(subtotal)}</span>
                </div>
                <div class="sum-row">
                    <span>Phí vận chuyển</span>
                    <span>${shipping === 0 ? 'Miễn phí' : formatPrice(shipping)}</span>
                </div>
                <div class="sum-row">
                    <span>VAT (10%)</span>
                    <span>${formatPrice(vat)}</span>
                </div>
                ${discountAmount > 0 ? `
                <div class="sum-row discount-row">
                    <span>Giảm giá</span>
                    <span>-${formatPrice(discountAmount)}</span>
                </div>
                ` : ''}
                <div class="sum-row total-row">
                    <span>Tổng thanh toán</span>
                    <span class="total-price">${formatPrice(total)}</span>
                </div>
            `;
        }
    }
    
    function applyVoucher(code) {
        const vouchers = {
            'INOLA10': { discount: 0.1, type: 'percent', name: 'Giảm 10%' },
            'INOLA50K': { discount: 50000, type: 'fixed', name: 'Giảm 50K' },
            'INOLA100K': { discount: 100000, type: 'fixed', name: 'Giảm 100K' },
            'FREESHIP': { discount: 30000, type: 'shipping', name: 'Miễn phí ship' }
        };
        
        if (vouchers[code]) {
            const voucher = vouchers[code];
            const cart = JSON.parse(localStorage.getItem('cart') || '[]');
            
            let subtotal = 0;
            cart.forEach(item => {
                subtotal += item.price * item.quantity;
            });
            
            let discountAmount = 0;
            if (voucher.type === 'percent') {
                discountAmount = Math.round(subtotal * voucher.discount);
            } else {
                discountAmount = voucher.discount;
            }
            
            // Save discount
            localStorage.setItem('orderDiscount', discountAmount.toString());
            localStorage.setItem('voucherCode', code);
            
            updateOrderSummary();
            showToast(`✓ Áp dụng mã thành công! ${voucher.name}`, 'success');
        } else {
            showToast('Mã giảm giá không hợp lệ!', 'error');
        }
    }
    
    function updatePaymentMethod() {
        const selectedPayment = document.querySelector('input[name="payment"]:checked');
        if (selectedPayment) {
            const paymentCard = selectedPayment.closest('.payment-card-item');
            const methodName = paymentCard.querySelector('.method-name').textContent;
            
            // Save payment method
            localStorage.setItem('paymentMethod', methodName);
            
            showToast(`Đã chọn: ${methodName}`, 'info');
        }
    }
    
    function placeOrder() {
        // Get order data
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const paymentMethod = localStorage.getItem('paymentMethod') || 'Thanh toán khi nhận hàng';
        const voucherCode = localStorage.getItem('voucherCode') || '';
        
        if (cart.length === 0) {
            showToast('Giỏ hàng trống!', 'error');
            return;
        }
        
        // Show loading
        const btn = document.querySelector('.btn-confirm');
        const originalText = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...';
        
        // Simulate order processing
        setTimeout(() => {
            // Calculate order total
            let subtotal = 0;
            cart.forEach(item => {
                subtotal += item.price * item.quantity;
            });
            
            const shipping = subtotal >= 500000 ? 0 : 30000;
            const discount = parseInt(localStorage.getItem('orderDiscount') || '0');
            const vat = Math.round((subtotal - discount) * 0.1);
            const total = subtotal + shipping - discount + vat;
            
            // Create order object
            const order = {
                orderId: 'ORD' + Date.now(),
                date: new Date().toISOString(),
                items: cart,
                subtotal: subtotal,
                shipping: shipping,
                discount: discount,
                vat: vat,
                total: total,
                paymentMethod: paymentMethod,
                voucherCode: voucherCode,
                status: 'Đang xử lý'
            };
            
            // Save order to localStorage
            let orders = JSON.parse(localStorage.getItem('orders') || '[]');
            orders.push(order);
            localStorage.setItem('orders', JSON.stringify(orders));
            
            // Clear cart and discount
            localStorage.removeItem('cart');
            localStorage.removeItem('orderDiscount');
            localStorage.removeItem('voucherCode');
            
            // Show success message
            showSuccessModal(order);
            
            // Reset button
            btn.disabled = false;
            btn.innerHTML = originalText;
            
        }, 1500);
    }
    
    function showSuccessModal(order) {
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'success-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease;
        `;
        
        modal.innerHTML = `
            <div style="
                background: white;
                padding: 40px;
                border-radius: 16px;
                max-width: 500px;
                text-align: center;
                animation: slideUp 0.3s ease;
            ">
                <div style="
                    width: 80px;
                    height: 80px;
                    background: #4CAF50;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 20px;
                ">
                    <i class="fa-solid fa-check" style="font-size: 40px; color: white;"></i>
                </div>
                <h2 style="color: #333; margin-bottom: 10px;">Đặt hàng thành công!</h2>
                <p style="color: #666; margin-bottom: 20px;">
                    Mã đơn hàng: <strong>${order.orderId}</strong>
                </p>
                <p style="color: #666; margin-bottom: 30px;">
                    Tổng tiền: <strong style="color: #6c5ce7; font-size: 24px;">${formatPrice(order.total)}</strong>
                </p>
                <p style="color: #999; font-size: 14px; margin-bottom: 30px;">
                    Cảm ơn bạn đã mua hàng! Chúng tôi sẽ liên hệ với bạn sớm nhất.
                </p>
                <button onclick="window.location.href='HomePageAfter.html'" style="
                    background: #6c5ce7;
                    color: white;
                    border: none;
                    padding: 12px 30px;
                    border-radius: 8px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    margin-right: 10px;
                ">
                    Về trang chủ
                </button>
                <button onclick="window.location.href='UserOrder.html'" style="
                    background: white;
                    color: #6c5ce7;
                    border: 2px solid #6c5ce7;
                    padding: 12px 30px;
                    border-radius: 8px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                ">
                    Xem đơn hàng
                </button>
            </div>
        `;
        
        // Add animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes slideUp {
                from {
                    transform: translateY(50px);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(modal);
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
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
});
