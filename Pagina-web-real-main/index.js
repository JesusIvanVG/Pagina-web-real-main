document.addEventListener('DOMContentLoaded', () => {
    // === 1. Elementos del DOM ===
    const btnCartToggle = document.getElementById('btn-cart-toggle');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const btnCloseCart = document.getElementById('btn-close-cart');
    const cartRowProduct = document.getElementById('cart-row-product');
    const cartTotalAmount = document.getElementById('cart-total-amount');
    const contadorProductos = document.getElementById('contador-productos');
    const cartDrawerBadge = document.getElementById('cart-drawer-badge');
    const btnCheckout = document.getElementById('btn-checkout');
    
    const searchInput = document.getElementById('search-input');
    const brandFiltersContainer = document.getElementById('brand-filters-container');
    const productsGrid = document.getElementById('products-grid');
    const productsCount = document.getElementById('products-count');
    const toastContainer = document.getElementById('toast-container');

    // === 2. Estado Global de la Aplicación ===
    // Inicializar el carrito recuperando datos guardados en localStorage
    let allProducts = JSON.parse(localStorage.getItem('cartProducts')) || [];

    // === 3. Control del Drawer del Carrito ===
    const toggleCart = () => {
        cartOverlay.classList.toggle('active');
        cartDrawer.classList.toggle('active');
    };

    btnCartToggle.addEventListener('click', toggleCart);
    btnCloseCart.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', toggleCart);

    // === 4. Lógica de Notificaciones Toast ===
    const showToast = (message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        const successSvg = `
            <svg class="toast-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        `;
        const errorSvg = `
            <svg class="toast-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        `;

        toast.innerHTML = `
            ${type === 'success' ? successSvg : errorSvg}
            <div class="toast-content">${message}</div>
        `;

        toastContainer.appendChild(toast);

        // Auto-eliminar después de 3 segundos
        setTimeout(() => {
            toast.classList.add('toast-out');
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }, 3000);
    };

    // === 5. Renderizado y Gestión del Carrito ===
    const updateCartDOM = () => {
        // Limpiar contenedor
        cartRowProduct.innerHTML = '';

        if (allProducts.length === 0) {
            // Estado vacío del carrito
            cartRowProduct.innerHTML = `
                <div class="cart-empty">
                    <svg class="cart-empty-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                    </svg>
                    <p class="cart-empty-text">El carrito está vacío</p>
                </div>
            `;
            // Deshabilitar botón de pago si está vacío
            btnCheckout.style.pointerEvents = 'none';
            btnCheckout.style.opacity = '0.5';
        } else {
            btnCheckout.style.pointerEvents = 'auto';
            btnCheckout.style.opacity = '1';
        }

        let total = 0;
        let totalQty = 0;

        allProducts.forEach(product => {
            const itemHTML = document.createElement('div');
            itemHTML.className = 'cart-product';
            itemHTML.innerHTML = `
                <img class="cart-product-img" src="${product.image}" alt="${product.title}" />
                <div class="info-cart-product">
                    <p class="titulo-producto-carrito">${product.title}</p>
                    <div class="cart-item-price-row">
                        <span class="precio-producto-carrito">${product.price}</span>
                        
                        <!-- Controladores de cantidad -->
                        <div class="qty-controls" data-title="${product.title}">
                            <button class="qty-btn btn-qty-minus">-</button>
                            <span class="cantidad-producto-carrito">${product.quantity}</span>
                            <button class="qty-btn btn-qty-plus">+</button>
                        </div>
                    </div>
                </div>
                <!-- Botón eliminar -->
                <button class="btn-remove-item" data-title="${product.title}">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                </button>
            `;
            cartRowProduct.appendChild(itemHTML);

            // Calcular acumulados
            const priceNumber = parseFloat(product.price.replace('$', ''));
            total += product.quantity * priceNumber;
            totalQty += product.quantity;
        });

        // Actualizar valores de totales en pantalla
        cartTotalAmount.textContent = `$${total.toFixed(2)}`;
        contadorProductos.textContent = totalQty;
        cartDrawerBadge.textContent = totalQty;

        // Efecto visual sutil (pulse) en el contador superior si hay cambios
        contadorProductos.parentElement.classList.add('pulse');
        setTimeout(() => {
            contadorProductos.parentElement.classList.remove('pulse');
        }, 300);

        // Sincronizar persistentemente con localStorage
        localStorage.setItem('cartProducts', JSON.stringify(allProducts));
        localStorage.setItem('cartTotal', `$${total.toFixed(2)}`);
    };

    // === 6. Escuchar clicks dentro de la Grid de Productos (Añadir) ===
    productsGrid.addEventListener('click', e => {
        const btnAdd = e.target.closest('.btn-add-cart');
        if (btnAdd) {
            const productCard = btnAdd.closest('.item');
            const title = productCard.querySelector('h2').textContent;
            const price = productCard.querySelector('.price').textContent;
            const image = productCard.querySelector('img').getAttribute('src');

            const itemInfo = {
                title,
                price,
                image,
                quantity: 1
            };

            const existsIndex = allProducts.findIndex(p => p.title === itemInfo.title);

            if (existsIndex > -1) {
                allProducts[existsIndex].quantity++;
            } else {
                allProducts.push(itemInfo);
            }

            updateCartDOM();
            showToast(`¡"${title}" se añadió al carrito!`, 'success');
        }
    });

    // === 7. Escuchar clicks dentro del Drawer del Carrito (Modificar Cantidad / Eliminar) ===
    cartRowProduct.addEventListener('click', e => {
        // Botón Incrementar (+)
        if (e.target.classList.contains('btn-qty-plus')) {
            const title = e.target.closest('.qty-controls').dataset.title;
            const item = allProducts.find(p => p.title === title);
            if (item) {
                item.quantity++;
                updateCartDOM();
            }
        }

        // Botón Decrementar (-)
        if (e.target.classList.contains('btn-qty-minus')) {
            const title = e.target.closest('.qty-controls').dataset.title;
            const item = allProducts.find(p => p.title === title);
            if (item) {
                if (item.quantity > 1) {
                    item.quantity--;
                } else {
                    allProducts = allProducts.filter(p => p.title !== title);
                    showToast(`"${title}" eliminado del carrito`, 'error');
                }
                updateCartDOM();
            }
        }

        // Botón Eliminar (Trash icon)
        const btnRemove = e.target.closest('.btn-remove-item');
        if (btnRemove) {
            const title = btnRemove.dataset.title;
            allProducts = allProducts.filter(p => p.title !== title);
            updateCartDOM();
            showToast(`"${title}" eliminado del carrito`, 'error');
        }
    });

    // === 8. Lógica del Buscador y Filtros por Botón ===
    let selectedBrand = 'all';
    let searchTerm = '';

    const filterProducts = () => {
        const productCards = productsGrid.querySelectorAll('.item');
        let visibleCount = 0;

        // Eliminar mensaje previo de sin resultados si existe
        const noResultsMessage = productsGrid.querySelector('.no-results');
        if (noResultsMessage) noResultsMessage.remove();

        productCards.forEach(card => {
            const title = card.querySelector('h2').textContent.toLowerCase();
            const brand = card.dataset.brand;
            
            const matchesSearch = title.includes(searchTerm.toLowerCase());
            const matchesBrand = selectedBrand === 'all' || brand === selectedBrand;

            if (matchesSearch && matchesBrand) {
                card.style.display = 'flex';
                // Animación de aparición suave
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
                visibleCount++;
            } else {
                card.style.display = 'none';
                card.style.opacity = '0';
                card.style.transform = 'scale(0.95)';
            }
        });

        // Actualizar el contador de productos visibles en la sección
        productsCount.textContent = visibleCount;

        // Mostrar estado vacío de catálogo si no coincide nada
        if (visibleCount === 0) {
            const emptyGrid = document.createElement('div');
            emptyGrid.className = 'no-results';
            emptyGrid.innerHTML = `
                <svg class="no-results-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 15.75l-2.489-2.489m0 0a3.375 3.375 0 10-4.773-4.773 3.375 3.375 0 004.774 4.774zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3>No se encontraron resultados</h3>
                <p>Intenta buscando otros términos o seleccionando otra marca.</p>
            `;
            productsGrid.appendChild(emptyGrid);
        }
    };

    // Escuchador de entrada de texto
    searchInput.addEventListener('input', e => {
        searchTerm = e.target.value;
        filterProducts();
    });

    // Escuchador de botones de filtro por marca
    brandFiltersContainer.addEventListener('click', e => {
        const btnFilter = e.target.closest('.btn-filter');
        if (btnFilter) {
            // Actualizar clase activa en los botones
            brandFiltersContainer.querySelectorAll('.btn-filter').forEach(btn => {
                btn.classList.remove('active');
            });
            btnFilter.classList.add('active');

            selectedBrand = btnFilter.dataset.filter;
            filterProducts();
        }
    });

    // === 9. Flujo de Checkout ===
    btnCheckout.addEventListener('click', e => {
        if (allProducts.length === 0) {
            e.preventDefault();
            showToast('El carrito está vacío', 'error');
            return;
        }
        
        // Guardar valores en localStorage justo antes de navegar por si acaso
        localStorage.setItem('cartProducts', JSON.stringify(allProducts));
        const totalText = cartTotalAmount.textContent;
        localStorage.setItem('cartTotal', totalText);
    });

    // === 10. Inicialización de la Aplicación ===
    updateCartDOM();
});