document.addEventListener('DOMContentLoaded', () => {
    // === User Greeting in Navbar ===
    const userGreeting = document.getElementById('user-greeting');
    const storedUser = localStorage.getItem('user');
    if (storedUser && userGreeting) {
        const userData = JSON.parse(storedUser);
        const firstName = userData.fullname ? userData.fullname.split(' ')[0] : 'Kullanıcı';
        userGreeting.textContent = `Merhaba, ${firstName}`;
        userGreeting.style.display = 'inline-block';
    }

    // === Sidebar & Navbar Logic ===
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const closeBtn = document.getElementById('close-btn');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    
    // Cart Elements
    const cartBtn = document.querySelector('.cart-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    
    const navbar = document.querySelector('.navbar');

    function openSidebar() {
        sidebar.classList.add('active');
        sidebarOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeSidebar() {
        sidebar.classList.remove('active');
        sidebarOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    function openCart() {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Event Listeners for Menus
    if(hamburgerBtn) hamburgerBtn.addEventListener('click', openSidebar);
    if(closeBtn) closeBtn.addEventListener('click', closeSidebar);
    if(sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

    if(cartBtn) cartBtn.addEventListener('click', openCart);
    if(closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if(cartOverlay) cartOverlay.addEventListener('click', closeCart);

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(255, 255, 255, 0.9)';
            navbar.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.05)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.6)';
            navbar.style.boxShadow = 'none';
        }
    });

    // === Category Filtering Logic ===
    const filterBtns = document.querySelectorAll('.filter-pill, .category-filter');
    const productCards = document.querySelectorAll('.product-card');
    const currentCategoryText = document.getElementById('current-category-text');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const category = btn.getAttribute('data-category');
            
            if(btn.classList.contains('category-filter')) {
                closeSidebar();
                document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
            }

            document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            const matchingPill = document.querySelector(`.filter-pill[data-category="${category}"]`);
            if(matchingPill) matchingPill.classList.add('active');

            const categoryNames = {
                'hepsi': 'Tüm Ürünler',
                'kahvaltilik': 'Kahvaltılık',
                'atistirmalik': 'Atıştırmalık',
                'icecek': 'Doğal İçecekler'
            };
            if(currentCategoryText) {
                currentCategoryText.textContent = `${categoryNames[category]} gösteriliyor`;
            }

            productCards.forEach(card => {
                card.style.transform = 'scale(0.8)';
                card.style.opacity = '0';
                
                setTimeout(() => {
                    const cardCategory = card.getAttribute('data-category');
                    if (category === 'hepsi' || category === cardCategory) {
                        card.classList.remove('hide');
                        setTimeout(() => {
                            card.style.transform = 'scale(1)';
                            card.style.opacity = '1';
                        }, 50);
                    } else {
                        card.classList.add('hide');
                    }
                }, 300);
            });
        });
    });

    // === Explore Button ===
    const exploreBtn = document.getElementById('explore-btn');
    if(exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        });
    }

    // === Shopping Cart Logic ===
    let cartCount = 0;
    const cartBadge = document.querySelector('.cart-badge');
    const addToCartBtns = document.querySelectorAll('.btn-add-cart');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const emptyCartMsg = document.querySelector('.empty-cart-msg');
    const cartTotalPriceEl = document.getElementById('cart-total-price');
    
    let currentTotal = 0;

    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Find product details
            const card = e.target.closest('.product-card');
            const title = card.querySelector('h3').textContent;
            const priceText = card.querySelector('.price').textContent;
            const priceValue = parseFloat(priceText.replace('₺', ''));
            const imgSrc = card.querySelector('img').src;

            // Bounce animation on button
            const originalTransform = btn.style.transform;
            btn.style.transform = 'scale(0.9) rotate(-15deg)';
            
            setTimeout(() => {
                btn.style.transform = originalTransform || 'scale(1) rotate(0deg)';
                
                // Update badge
                cartCount++;
                if(cartBadge) cartBadge.textContent = cartCount;
                
                // Badge pulse animation
                if(cartBadge) {
                    cartBadge.style.transform = 'scale(1.5)';
                    cartBadge.style.backgroundColor = '#1a1e21';
                    setTimeout(() => {
                        cartBadge.style.transform = 'scale(1)';
                        cartBadge.style.backgroundColor = '#d4a373';
                    }, 300);
                }

                // Add item to cart sidebar
                if(emptyCartMsg) emptyCartMsg.style.display = 'none';

                // Check if item already exists in cart (simple check by title)
                let existingItem = null;
                const items = document.querySelectorAll('.cart-item');
                items.forEach(item => {
                    if(item.querySelector('h4').textContent === title) {
                        existingItem = item;
                    }
                });

                if(existingItem) {
                    // Update quantity
                    const qtySpan = existingItem.querySelector('.qty-value');
                    let qty = parseInt(qtySpan.textContent);
                    qtySpan.textContent = qty + 1;
                } else {
                    // Create new cart item
                    const cartItemHTML = `
                        <div class="cart-item">
                            <img src="${imgSrc}" alt="${title}">
                            <div class="cart-item-info">
                                <h4>${title}</h4>
                                <p class="cart-item-price">${priceText}</p>
                                <div class="quantity-controls">
                                    <button class="qty-btn minus">-</button>
                                    <span class="qty-value">1</span>
                                    <button class="qty-btn plus">+</button>
                                </div>
                            </div>
                            <button class="remove-item">&times;</button>
                        </div>
                    `;
                    if(cartItemsContainer) cartItemsContainer.insertAdjacentHTML('beforeend', cartItemHTML);
                }

                // Update Total
                currentTotal += priceValue;
                if(cartTotalPriceEl) cartTotalPriceEl.textContent = `₺${currentTotal.toFixed(2)}`;

            }, 150);
        });
    });

    // Handle clicks inside Cart Sidebar (Remove & Qty)
    if(cartItemsContainer) {
        cartItemsContainer.addEventListener('click', (e) => {
            const item = e.target.closest('.cart-item');
            if(!item) return;

            const priceText = item.querySelector('.cart-item-price').textContent;
            const priceValue = parseFloat(priceText.replace('₺', ''));
            const qtySpan = item.querySelector('.qty-value');
            let qty = parseInt(qtySpan.textContent);

            if(e.target.classList.contains('remove-item')) {
                // Remove entirely
                currentTotal -= (priceValue * qty);
                cartCount -= qty;
                item.remove();
            } else if(e.target.classList.contains('plus')) {
                qty++;
                qtySpan.textContent = qty;
                currentTotal += priceValue;
                cartCount++;
            } else if(e.target.classList.contains('minus')) {
                if(qty > 1) {
                    qty--;
                    qtySpan.textContent = qty;
                    currentTotal -= priceValue;
                    cartCount--;
                } else {
                    currentTotal -= priceValue;
                    cartCount--;
                    item.remove();
                }
            }

            // Update badge & total
            if(cartBadge) cartBadge.textContent = cartCount;
            if(cartTotalPriceEl) cartTotalPriceEl.textContent = `₺${Math.abs(currentTotal).toFixed(2)}`;

            // Show empty message if cart is empty
            if(cartCount === 0 && emptyCartMsg) {
                emptyCartMsg.style.display = 'flex';
            }
        });
    }

    // === Product Modal Logic ===
    const productModal = document.getElementById('product-modal');
    const productModalOverlay = document.getElementById('product-modal-overlay');
    const closeModalBtn = document.getElementById('close-modal-btn');
    
    const modalImg = document.getElementById('modal-product-img');
    const modalCategory = document.getElementById('modal-product-category');
    const modalTitle = document.getElementById('modal-product-title');
    const modalPrice = document.getElementById('modal-product-price');
    const modalQtyValue = document.getElementById('modal-qty-value');
    const modalQtyMinus = document.getElementById('modal-qty-minus');
    const modalQtyPlus = document.getElementById('modal-qty-plus');
    const modalAddToCart = document.getElementById('modal-add-to-cart');

    let currentModalQty = 1;
    let currentModalProduct = null;

    function openProductModal(card) {
        const imgSrc = card.querySelector('img').src;
        const category = card.querySelector('.product-category').textContent;
        const title = card.querySelector('h3').textContent;
        const priceText = card.querySelector('.price').textContent;

        modalImg.src = imgSrc;
        modalCategory.textContent = category;
        modalTitle.textContent = title;
        modalPrice.textContent = priceText;
        
        currentModalQty = 1;
        if(modalQtyValue) modalQtyValue.textContent = currentModalQty;
        
        currentModalProduct = { 
            imgSrc, 
            category, 
            title, 
            priceText,
            priceValue: parseFloat(priceText.replace('₺', '')) 
        };

        if(productModal) productModal.classList.add('active');
        if(productModalOverlay) productModalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeProductModal() {
        if(productModal) productModal.classList.remove('active');
        if(productModalOverlay) productModalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if(closeModalBtn) closeModalBtn.addEventListener('click', closeProductModal);
    if(productModalOverlay) productModalOverlay.addEventListener('click', closeProductModal);

    if(modalQtyMinus) {
        modalQtyMinus.addEventListener('click', () => {
            if(currentModalQty > 1) {
                currentModalQty--;
                modalQtyValue.textContent = currentModalQty;
            }
        });
    }

    if(modalQtyPlus) {
        modalQtyPlus.addEventListener('click', () => {
            currentModalQty++;
            modalQtyValue.textContent = currentModalQty;
        });
    }

    if(modalAddToCart) {
        modalAddToCart.addEventListener('click', () => {
            if(!currentModalProduct) return;
            
            // Add to cart logic
            const { title, priceValue, priceText, imgSrc } = currentModalProduct;
            const qtyToAdd = currentModalQty;

            // Update badge
            cartCount += qtyToAdd;
            if(cartBadge) {
                cartBadge.textContent = cartCount;
                cartBadge.style.transform = 'scale(1.5)';
                cartBadge.style.backgroundColor = '#1a1e21';
                setTimeout(() => {
                    cartBadge.style.transform = 'scale(1)';
                    cartBadge.style.backgroundColor = '#d4a373';
                }, 300);
            }

            if(emptyCartMsg) emptyCartMsg.style.display = 'none';

            let existingItem = null;
            const items = document.querySelectorAll('.cart-item');
            items.forEach(item => {
                if(item.querySelector('h4').textContent === title) {
                    existingItem = item;
                }
            });

            if(existingItem) {
                const qtySpan = existingItem.querySelector('.qty-value');
                let qty = parseInt(qtySpan.textContent);
                qtySpan.textContent = qty + qtyToAdd;
            } else {
                const cartItemHTML = `
                    <div class="cart-item">
                        <img src="${imgSrc}" alt="${title}">
                        <div class="cart-item-info">
                            <h4>${title}</h4>
                            <p class="cart-item-price">${priceText}</p>
                            <div class="quantity-controls">
                                <button class="qty-btn minus">-</button>
                                <span class="qty-value">${qtyToAdd}</span>
                                <button class="qty-btn plus">+</button>
                            </div>
                        </div>
                        <button class="remove-item">&times;</button>
                    </div>
                `;
                if(cartItemsContainer) cartItemsContainer.insertAdjacentHTML('beforeend', cartItemHTML);
            }

            currentTotal += (priceValue * qtyToAdd);
            if(cartTotalPriceEl) cartTotalPriceEl.textContent = `₺${currentTotal.toFixed(2)}`;

            // Button Animation
            const originalText = modalAddToCart.textContent;
            modalAddToCart.textContent = "Eklendi!";
            modalAddToCart.style.backgroundColor = "#1a1e21";
            modalAddToCart.style.color = "#fff";
            
            setTimeout(() => {
                modalAddToCart.textContent = originalText;
                modalAddToCart.style.backgroundColor = "";
                modalAddToCart.style.color = "";
                closeProductModal();
                openCart();
            }, 600);
        });
    }

    // Bind click to product cards
    productCards.forEach(card => {
        card.addEventListener('click', (e) => {
            if(e.target.closest('.btn-add-cart')) return;
            openProductModal(card);
        });
    });

    // === Checkout Logic ===
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', async () => {
            // Check if cart is empty
            if (cartCount === 0) {
                alert('Sepetiniz boş! Lütfen önce ürün ekleyin.');
                return;
            }

            // Check if user is logged in
            const userStr = localStorage.getItem('user');
            if (!userStr) {
                alert('Lütfen sipariş vermek için önce giriş yapın.');
                window.location.href = 'login.html';
                return;
            }

            const user = JSON.parse(userStr);

            // Collect cart items
            const cartItems = document.querySelectorAll('.cart-item');
            const products = [];
            cartItems.forEach(item => {
                const title = item.querySelector('h4').textContent;
                const priceText = item.querySelector('.cart-item-price').textContent;
                const qtyText = item.querySelector('.qty-value').textContent;
                
                products.push({
                    title: title,
                    price: parseFloat(priceText.replace('₺', '')),
                    quantity: parseInt(qtyText)
                });
            });

            const totalAmount = parseFloat(cartTotalPriceEl.textContent.replace('₺', ''));

            checkoutBtn.textContent = 'İşleniyor...';
            checkoutBtn.disabled = true;

            try {
                const response = await fetch('/api/orders/create', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId: user.id,
                        products: products,
                        totalAmount: totalAmount
                    })
                });

                const data = await response.json();

                if (data.success) {
                    alert('Siparişiniz başarıyla alındı! Teşekkür ederiz.');
                    // Clear cart
                    if (cartItemsContainer) cartItemsContainer.innerHTML = '';
                    cartCount = 0;
                    currentTotal = 0;
                    if (cartBadge) cartBadge.textContent = '0';
                    if (cartTotalPriceEl) cartTotalPriceEl.textContent = '₺0.00';
                    if (emptyCartMsg) emptyCartMsg.style.display = 'flex';
                    closeCart();
                } else {
                    alert('Hata: ' + data.message);
                }
            } catch (error) {
                console.error(error);
                alert('Sipariş verilirken bir hata oluştu.');
            } finally {
                checkoutBtn.textContent = 'Siparişi Tamamla';
                checkoutBtn.disabled = false;
            }
        });
    }

    // === Scroll Animations ===
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('hide')) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    productCards.forEach((card) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(50px)';
        observer.observe(card);
    });
});
