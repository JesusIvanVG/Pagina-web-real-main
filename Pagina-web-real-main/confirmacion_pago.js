document.addEventListener('DOMContentLoaded', () => {
    // === 1. Elementos del DOM ===
    const paymentForm = document.getElementById('payment-form');
    const checkoutMainGrid = document.getElementById('checkout-main-grid');
    const successScreen = document.getElementById('success-screen');
    const btnBackStore = document.querySelector('.btn-back-store');
    
    // Resumen del Pedido
    const cartSummaryItems = document.getElementById('cart-summary-items');
    const summarySubtotal = document.getElementById('summary-subtotal');
    const totalAmountDisplay = document.getElementById('totalAmount');
    
    // Tarjeta Virtual e Inputs
    const creditCard = document.getElementById('credit-card');
    const displayCardNumber = document.getElementById('display-card-number');
    const displayCardName = document.getElementById('display-card-name');
    const displayCardExpiry = document.getElementById('display-card-expiry');
    const displayCardCvv = document.getElementById('display-card-cvv');
    const cardNetworkLogo = document.getElementById('card-network-logo');
    
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const addressInput = document.getElementById('address');
    const cardNumberInput = document.getElementById('card-number');
    const expiryInput = document.getElementById('expiry-date');
    const cvvInput = document.getElementById('cvv');
    
    const btnPaySubmit = document.getElementById('btn-pay-submit');
    const btnSpinner = document.getElementById('btn-spinner');

    // Recibo Final de Éxito
    const receiptOrderId = document.getElementById('receipt-order-id');
    const receiptDate = document.getElementById('receipt-date');
    const receiptItemsList = document.getElementById('receipt-items-list');
    const receiptClientName = document.getElementById('receipt-client-name');
    const receiptDeliveryAddress = document.getElementById('receipt-delivery-address');
    const receiptCardBrand = document.getElementById('receipt-card-brand');
    const receiptTotalPaid = document.getElementById('receipt-total-paid');

    // === 2. Cargar Datos del Carrito desde LocalStorage ===
    const cartProducts = JSON.parse(localStorage.getItem('cartProducts')) || [];
    const cartTotal = localStorage.getItem('cartTotal') || '$0.00';

    // Redirigir al inicio si no hay productos (prevención de acceso manual vacío)
    if (cartProducts.length === 0 && !successScreen.classList.contains('hidden')) {
        // Si no estamos en la pantalla de éxito y el carrito está vacío, regresar
        window.location.href = 'inicio.html';
        return;
    }

    // === 3. Renderizar Resumen en Lateral ===
    const renderSummary = () => {
        cartSummaryItems.innerHTML = '';
        
        cartProducts.forEach(product => {
            const itemRow = document.createElement('div');
            itemRow.className = 'cart-item';
            itemRow.innerHTML = `
                <div class="cart-item-info">${product.quantity} x ${product.title}</div>
                <div class="cart-item-price">${product.price}</div>
            `;
            cartSummaryItems.appendChild(itemRow);
        });

        summarySubtotal.textContent = cartTotal;
        totalAmountDisplay.textContent = cartTotal;
        
        // Estilizar botón con el monto de cobro
        btnPaySubmit.querySelector('.btn-text').textContent = `Pagar ${cartTotal}`;
    };

    renderSummary();

    // === 4. Interactividad de la Tarjeta de Crédito Virtual ===

    // Nombre en Tarjeta
    nameInput.addEventListener('input', e => {
        const val = e.target.value;
        displayCardName.textContent = val ? val.toUpperCase() : 'NOMBRE COMPLETO';
    });

    // Número de Tarjeta (Formateo y Detección de Marca)
    cardNumberInput.addEventListener('input', e => {
        let val = e.target.value.replace(/\D/g, ''); // Solo números
        
        // Limitar a 16 dígitos reales
        if (val.length > 16) {
            val = val.substring(0, 16);
        }

        // Dividir con espacios cada 4 dígitos
        let formattedVal = '';
        for (let i = 0; i < val.length; i++) {
            if (i > 0 && i % 4 === 0) {
                formattedVal += ' ';
            }
            formattedVal += val[i];
        }
        
        e.target.value = formattedVal;

        // Actualizar visualización en la tarjeta
        let displayVal = formattedVal;
        const totalPad = 19; // 16 digitos + 3 espacios
        if (displayVal.length < totalPad) {
            // Rellenar lo faltante con puntitos agrupados
            let rawLength = val.length;
            let dotsNeeded = 16 - rawLength;
            let dotsStr = '';
            for (let j = rawLength; j < 16; j++) {
                if (j > 0 && j % 4 === 0) {
                    dotsStr += ' ';
                }
                dotsStr += '•';
            }
            displayVal = formattedVal + dotsStr;
        }
        displayCardNumber.textContent = displayVal;

        // Detectar Marca (Visa: empieza con 4, Mastercard: empieza con 5)
        if (val.startsWith('4')) {
            cardNetworkLogo.innerHTML = 'Visa';
            cardNetworkLogo.style.background = 'rgba(255, 255, 255, 0.25)';
            cardNetworkLogo.style.color = '#ffffff';
        } else if (val.startsWith('5')) {
            cardNetworkLogo.innerHTML = 'Mastercard';
            cardNetworkLogo.style.background = 'rgba(255, 255, 255, 0.25)';
            cardNetworkLogo.style.color = '#ffffff';
        } else {
            cardNetworkLogo.innerHTML = 'UdeLine';
            cardNetworkLogo.style.background = 'rgba(255, 255, 255, 0.15)';
        }
    });

    // Fecha de Expiración (Formateo MM/AA)
    expiryInput.addEventListener('input', e => {
        let val = e.target.value.replace(/\D/g, ''); // Solo números
        
        if (val.length > 4) {
            val = val.substring(0, 4);
        }

        let formattedVal = val;
        if (val.length > 2) {
            formattedVal = val.substring(0, 2) + '/' + val.substring(2);
        }

        e.target.value = formattedVal;

        // Actualizar tarjeta
        let displayExpiry = formattedVal;
        if (formattedVal.length === 0) {
            displayExpiry = 'MM/AA';
        } else if (formattedVal.length === 1) {
            displayExpiry = formattedVal + 'M/AA';
        } else if (formattedVal.length === 2) {
            displayExpiry = formattedVal + '/AA';
        } else if (formattedVal.length === 3) {
            displayExpiry = formattedVal + 'A';
        }
        displayCardExpiry.textContent = displayExpiry;
    });

    // CVV (Código de Seguridad) y Efecto Volteado (Flip 3D)
    cvvInput.addEventListener('input', e => {
        const val = e.target.value.replace(/\D/g, ''); // Solo números
        e.target.value = val;

        let displayCvv = '';
        for (let i = 0; i < 3; i++) {
            if (i < val.length) {
                displayCvv += '•'; // Enmascarar con bolitas
            } else {
                displayCvv += '•';
            }
        }
        displayCardCvv.textContent = val ? val : '•••';
    });

    // Al enfocar el CVV, voltear tarjeta al reverso
    cvvInput.addEventListener('focus', () => {
        creditCard.classList.add('flipped');
    });

    // Al salir del CVV, voltear de regreso al frente
    cvvInput.addEventListener('blur', () => {
        creditCard.classList.remove('flipped');
    });


    // === 5. Envío del Formulario y Procesamiento de Pago ===
    paymentForm.addEventListener('submit', e => {
        e.preventDefault();

        // Activar estado de carga (Spinner y deshabilitar)
        btnPaySubmit.disabled = true;
        btnSpinner.classList.remove('hidden');
        btnPaySubmit.querySelector('.btn-text').textContent = 'Procesando Pago Seguro...';

        // Simular llamada al servidor o pasarela (2 segundos)
        setTimeout(() => {
            // Desactivar spinner
            btnSpinner.classList.add('hidden');

            // Generar datos aleatorios y de fecha reales para el ticket
            const randomOrderId = `UD-${Math.floor(10000 + Math.random() * 90000)}`;
            const today = new Date();
            const dateOptions = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
            const formattedDate = today.toLocaleDateString('es-ES', dateOptions);

            // Obtener datos ingresados
            const clientName = nameInput.value;
            const deliveryAddress = addressInput.value;
            const rawCardNum = cardNumberInput.value.replace(/\s/g, '');
            const cardBrandDetected = cardNetworkLogo.textContent;
            const cardEnding = rawCardNum.slice(-4) || '4000';

            // Rellenar datos en el Recibo/Ticket
            receiptOrderId.textContent = `Pedido #${randomOrderId}`;
            receiptDate.textContent = formattedDate;
            receiptClientName.textContent = clientName.toUpperCase();
            receiptDeliveryAddress.textContent = deliveryAddress;
            receiptCardBrand.textContent = `${cardBrandDetected} terminada en *${cardEnding}`;
            receiptTotalPaid.textContent = cartTotal;

            // Inyectar productos comprados en la lista del ticket
            receiptItemsList.innerHTML = '';
            cartProducts.forEach(product => {
                const priceNumber = parseFloat(product.price.replace('$', ''));
                const subtotal = product.quantity * priceNumber;

                const itemRow = document.createElement('div');
                itemRow.className = 'receipt-item-row';
                itemRow.innerHTML = `
                    <span>${product.quantity} x ${product.title}</span>
                    <span>$${subtotal.toFixed(2)}</span>
                `;
                receiptItemsList.appendChild(itemRow);
            });

            // Ocultar sección de pasarela y mostrar pantalla de éxito
            checkoutMainGrid.classList.add('hidden');
            btnBackStore.classList.add('hidden');
            successScreen.classList.remove('hidden');

            // Limpiar carrito en LocalStorage
            localStorage.removeItem('cartProducts');
            localStorage.removeItem('cartTotal');

            // Subir el scroll suavemente al inicio para contemplar el recibo
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });

        }, 2200);
    });
});
