
// Productos iniciales
const productosIniciales = [
    { id: 1, nombre: "Teclado mecánico", precio: 25000, categoria: "Periféricos", stock: 10 },
    { id: 2, nombre: "Mouse inalámbrico", precio: 15000, categoria: "Periféricos", stock: 15 },
    { id: 3, nombre: "Monitor 24 pulgadas", precio: 120000, categoria: "Pantallas", stock: 5 },
    { id: 4, nombre: "Auriculares", precio: 40000, categoria: "Audio", stock: 8 },
    { id: 5, nombre: "Webcam HD", precio: 30000, categoria: "Video", stock: 4 }
];

// Claves del storage
const claveCatalogo = "tienda_catalogo";
const claveCarrito = "tienda_carrito";
const claveContador = "tienda_contador";

// Recuperar los datos guardados
let catalogoProductos = JSON.parse(localStorage.getItem(claveCatalogo)) ?? JSON.parse(JSON.stringify(productosIniciales));
let carritoCompras = JSON.parse(localStorage.getItem(claveCarrito)) ?? [];
let contadorId = parseInt(localStorage.getItem(claveContador)) || 6;

// Elementos del DOM
const formProducto = document.getElementById("form-producto");
const inputNombre = document.getElementById("input-nombre");
const inputCategoria = document.getElementById("input-categoria");
const inputPrecio = document.getElementById("input-precio");
const inputStock = document.getElementById("input-stock");
const mensajeFeedback = document.getElementById("mensaje-feedback");
const inputBusqueda = document.getElementById("input-busqueda");
const contenedorItems = document.getElementById("contenedor-items");
const contenedorCarrito = document.getElementById("contenedor-carrito");
const totalCarrito = document.getElementById("total-carrito");
const btnVaciar = document.getElementById("btn-vaciar");
const btnConfirmar = document.getElementById("btn-confirmar");
const btnResetStorage = document.getElementById("btn-reset-storage");

// Guardar los datos
function guardarDatos() {
    localStorage.setItem(claveCatalogo, JSON.stringify(catalogoProductos));
    localStorage.setItem(claveCarrito, JSON.stringify(carritoCompras));
    localStorage.setItem(claveContador, contadorId);
}

// Mostrar mensajes
function mostrarFeedback(texto, tipo) {
    mensajeFeedback.textContent = texto;
    mensajeFeedback.className = tipo === "exito" ? "mensaje-feedback mensaje-exito" : "mensaje-feedback mensaje-error";
}

// Mostrar productos
function renderizarProductos(lista) {
    contenedorItems.innerHTML = "";

    if (lista.length === 0) {
        contenedorItems.innerHTML = '<p class="texto-vacio">No hay productos para mostrar.</p>';
        return;
    }

    lista.forEach((producto) => {
        const { id, nombre, categoria, precio, stock } = producto;
        const precioConIva = precio * 1.21;
        const textoStock = stock > 0 ? "Stock: " + stock : "Sin stock";

        const tarjeta = document.createElement("div");
        tarjeta.className = "tarjeta-producto";

        tarjeta.innerHTML = `
            <div class="info-producto">
                <h3>${nombre}</h3>
                <p>Categoría: ${categoria}</p>
                <p>Precio: $${precio.toFixed(2)}</p>
                <p>Precio con IVA: $${precioConIva.toFixed(2)}</p>
                <p>${textoStock}</p>
            </div>

            <div class="acciones-producto">
                <button type="button" class="btn-comprar" data-id="${id}">Comprar</button>
                <button type="button" class="btn-eliminar" data-id="${id}">Eliminar</button>
            </div>
        `;

        contenedorItems.appendChild(tarjeta);
    });
}

// Mostrar carrito
function renderizarCarrito() {
    contenedorCarrito.innerHTML = "";

    if (carritoCompras.length === 0) {
        contenedorCarrito.innerHTML = '<p class="texto-vacio">El carrito está vacío.</p>';
        totalCarrito.textContent = "Total (IVA incluido): $0";
        return;
    }

    carritoCompras.forEach((item) => {
        const { nombre, cantidad, subtotal } = item;

        const fila = document.createElement("div");
        fila.className = "item-carrito";

        fila.innerHTML = `
            <span>${nombre} (x${cantidad})</span>
            <span>Subtotal: $${subtotal.toFixed(2)}</span>
        `;

        contenedorCarrito.appendChild(fila);
    });

    const total = carritoCompras.reduce((acumulador, item) => acumulador + item.subtotal, 0);
    totalCarrito.textContent = "Total (IVA incluido): $" + total.toFixed(2);
}

// Agregar un producto
function manejarAgregarProducto(event) {
    event.preventDefault();

    const nombre = inputNombre.value.trim();
    const categoria = inputCategoria.value.trim();
    const precio = parseFloat(inputPrecio.value);
    const stock = parseInt(inputStock.value);

    if (nombre === "" || categoria === "") {
        mostrarFeedback("Completá el nombre y la categoría.", "error");
        return;
    }

    if (isNaN(precio) || precio <= 0) {
        mostrarFeedback("Ingresá un precio válido.", "error");
        return;
    }

    if (isNaN(stock) || stock < 0) {
        mostrarFeedback("Ingresá un stock válido.", "error");
        return;
    }

    const nuevoProducto = {
        id: contadorId,
        nombre: nombre,
        precio: precio,
        categoria: categoria,
        stock: stock
    };

    catalogoProductos.push(nuevoProducto);
    contadorId++;

    guardarDatos();
    formProducto.reset();
    inputBusqueda.value = "";

    renderizarProductos(catalogoProductos);
    mostrarFeedback("Producto agregado correctamente.", "exito");
}

// Buscar productos
function manejarBusqueda() {
    const textoBuscado = inputBusqueda.value.trim().toLowerCase();

    const productosFiltrados = catalogoProductos.filter((producto) => {
        const nombre = producto.nombre.toLowerCase();
        const categoria = producto.categoria.toLowerCase();

        return nombre.includes(textoBuscado) || categoria.includes(textoBuscado);
    });

    renderizarProductos(productosFiltrados);
}

// Agregar una unidad al carrito
function agregarUnidadAlCarrito(idProducto) {
    const producto = catalogoProductos.find((item) => item.id === idProducto);

    if (producto === undefined) {
        return;
    }

    if (producto.stock <= 0) {
        mostrarFeedback("No hay stock disponible.", "error");
        return;
    }

    producto.stock--;

    const precioConIva = producto.precio * 1.21;
    const itemCarrito = carritoCompras.find((item) => item.id === idProducto);

    if (itemCarrito !== undefined) {
        itemCarrito.cantidad++;
        itemCarrito.subtotal = itemCarrito.cantidad * precioConIva;
    } else {
        carritoCompras.push({
            id: producto.id,
            nombre: producto.nombre,
            cantidad: 1,
            subtotal: precioConIva
        });
    }

    guardarDatos();
    manejarBusqueda();
    renderizarCarrito();
    mostrarFeedback("Producto agregado al carrito.", "exito");
}

// Eliminar un producto
function eliminarProductoDelCatalogo(idProducto) {
    const producto = catalogoProductos.find((item) => item.id === idProducto);

    if (producto === undefined) {
        return;
    }

    const { nombre } = producto;

    catalogoProductos = catalogoProductos.filter((item) => item.id !== idProducto);
    carritoCompras = carritoCompras.filter((item) => item.id !== idProducto);

    guardarDatos();
    manejarBusqueda();
    renderizarCarrito();
    mostrarFeedback("Se eliminó " + nombre + " del catálogo.", "exito");
}

// Detectar los botones del catálogo
function manejarClickCatalogo(event) {
    const idTexto = event.target.getAttribute("data-id");
    const idProducto = parseInt(idTexto);

    if (isNaN(idProducto)) {
        return;
    }

    if (event.target.className === "btn-comprar") {
        agregarUnidadAlCarrito(idProducto);
    } else if (event.target.className === "btn-eliminar") {
        eliminarProductoDelCatalogo(idProducto);
    }
}

// Vaciar carrito y devolver el stock
function vaciarCarrito() {
    if (carritoCompras.length === 0) {
        mostrarFeedback("El carrito ya está vacío.", "error");
        return;
    }

    carritoCompras.forEach((itemCarrito) => {
        const producto = catalogoProductos.find((item) => item.id === itemCarrito.id);

        if (producto !== undefined) {
            producto.stock = producto.stock + itemCarrito.cantidad;
        }
    });

    carritoCompras = [];

    guardarDatos();
    manejarBusqueda();
    renderizarCarrito();
    mostrarFeedback("Se vació el carrito y se devolvió el stock.", "exito");
}

// Confirmar compra
function confirmarCompra() {
    if (carritoCompras.length === 0) {
        mostrarFeedback("El carrito está vacío.", "error");
        return;
    }

    carritoCompras = [];

    guardarDatos();
    renderizarCarrito();
    mostrarFeedback("Compra confirmada.", "exito");
}

// Restaurar datos iniciales
function restaurarDatosIniciales() {
    catalogoProductos = JSON.parse(JSON.stringify(productosIniciales));
    carritoCompras = [];
    contadorId = 6;
    inputBusqueda.value = "";

    guardarDatos();
    renderizarProductos(catalogoProductos);
    renderizarCarrito();
    mostrarFeedback("Se restauraron los productos iniciales.", "exito");
}

// Eventos
formProducto.addEventListener("submit", manejarAgregarProducto);
inputBusqueda.addEventListener("keyup", manejarBusqueda);
contenedorItems.addEventListener("click", manejarClickCatalogo);
btnVaciar.addEventListener("click", vaciarCarrito);
btnConfirmar.addEventListener("click", confirmarCompra);
btnResetStorage.addEventListener("click", restaurarDatosIniciales);

// Carga inicial
guardarDatos();
renderizarProductos(catalogoProductos);
renderizarCarrito();
