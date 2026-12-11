// Clase para los productos
class Producto {
    constructor(id, nombre, precio, categoria, stock) {
        this.id = id;
        this.nombre = nombre;
        this.precio = precio;
        this.categoria = categoria;
        this.stock = stock;
    }

    calcularPrecioConIva() {
        return this.precio * 1.21;
    }
}

// Claves de localStorage
const CLAVE_CATALOGO = "tienda_catalogo";
const CLAVE_CARRITO = "tienda_carrito";
const CLAVE_CONTADOR_ID = "tienda_contador_id";

// Datos iniciales por defecto
const productosPorDefecto = [
    new Producto(1, "Teclado mecánico", 25000, "Periféricos", 10),
    new Producto(2, "Mouse inalámbrico", 15000, "Periféricos", 15),
    new Producto(3, "Monitor 24''", 120000, "Pantallas", 5),
    new Producto(4, "Auriculares", 40000, "Audio", 8),
    new Producto(5, "Webcam HD", 30000, "Video", 4)
];

// Recupera el catálogo guardado o carga los productos iniciales usando ??
function cargarCatalogoInicial() {
    const datosGuardados = JSON.parse(localStorage.getItem(CLAVE_CATALOGO)) ?? null;

    if (datosGuardados === null) {
        return productosPorDefecto.map((item) => {
            const { id, nombre, precio, categoria, stock } = item;
            return new Producto(id, nombre, precio, categoria, stock);
        });
    }

    return datosGuardados.map((item) => {
        const { id, nombre, precio, categoria, stock } = item;
        return new Producto(id, nombre, precio, categoria, stock);
    });
}

// Recupera el carrito guardado o devuelve array vacío usando ??
function cargarCarritoInicial() {
    return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) ?? [];
}

// Estado de la aplicación sincronizado con Storage
let catalogoProductos = cargarCatalogoInicial();
let carritoCompras = cargarCarritoInicial();
let contadorId = parseInt(localStorage.getItem(CLAVE_CONTADOR_ID)) || 6;

// Elementos del DOM
const formProducto = document.getElementById("form-producto");
const inputNombre = document.getElementById("input-nombre");
const inputCategoria = document.getElementById("input-categoria");
const inputPrecio = document.getElementById("input-precio");
const inputStock = document.getElementById("input-stock");
const mensajeFeedback = document.getElementById("mensaje-feedback");
const inputBusqueda = document.getElementById("input-busqueda");
const btnResetStorage = document.getElementById("btn-reset-storage");
const contenedorItems = document.getElementById("contenedor-items");
const contenedorCarrito = document.getElementById("contenedor-carrito");
const totalCarrito = document.getElementById("total-carrito");
const btnVaciar = document.getElementById("btn-vaciar");
const btnConfirmar = document.getElementById("btn-confirmar");

// Guarda el estado completo en localStorage
function guardarEstadoEnStorage() {
    localStorage.setItem(CLAVE_CATALOGO, JSON.stringify(catalogoProductos));
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carritoCompras));
    localStorage.setItem(CLAVE_CONTADOR_ID, String(contadorId));
}

// Muestra mensajes en pantalla usando operador ternario
function mostrarFeedback(texto, tipo) {
    mensajeFeedback.textContent = texto;
    const claseTipo = tipo === "exito" ? "mensaje-exito" : "mensaje-error";
    mensajeFeedback.className = "mensaje-feedback " + claseTipo;
}

// Dibuja las tarjetas de productos usando destructuring
function renderizarProductos(lista) {
    contenedorItems.innerHTML = "";

    if (lista.length === 0) {
        contenedorItems.innerHTML = '<p class="texto-vacio">No se encontraron productos para mostrar.</p>';
        return;
    }

    lista.forEach((producto) => {
        const { id, nombre, categoria, precio, stock } = producto;
        const precioConIva = producto.calcularPrecioConIva().toFixed(0);
        const textoStock = stock > 0 ? "Stock: " + stock : "Sin stock";

        const tarjeta = document.createElement("div");
        tarjeta.className = "tarjeta-producto";

        tarjeta.innerHTML = `
            <div class="info-producto">
                <h3>${nombre}</h3>
                <p>Categoría: ${categoria} | Precio: $${precio} (c/IVA: $${precioConIva}) | ${textoStock}</p>
            </div>
            <div class="acciones-producto">
                <button type="button" class="btn-comprar" data-id="${id}">Comprar</button>
                <button type="button" class="btn-eliminar" data-id="${id}">Eliminar</button>
            </div>
        `;

        contenedorItems.appendChild(tarjeta);
    });
}

// Dibuja el carrito y calcula el total usando destructuring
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
            <span>Subtotal c/IVA: $${subtotal.toFixed(0)}</span>
        `;
        contenedorCarrito.appendChild(fila);
    });

    const total = carritoCompras.reduce((acumulador, item) => acumulador + item.subtotal, 0);
    totalCarrito.textContent = "Total (IVA incluido): $" + total.toFixed(0);
}

// Agrega un producto nuevo y actualiza Storage
function manejarAgregarProducto(event) {
    event.preventDefault();

    const nombre = inputNombre.value.trim();
    const categoria = inputCategoria.value.trim();
    const precio = parseFloat(inputPrecio.value);
    const stock = parseInt(inputStock.value);

    if (nombre === "" || categoria === "") {
        mostrarFeedback("Completá el nombre y la categoría del producto.", "error");
        return;
    }

    if (isNaN(precio) || precio <= 0) {
        mostrarFeedback("Ingresá un precio válido mayor a 0.", "error");
        return;
    }

    if (isNaN(stock) || stock < 0) {
        mostrarFeedback("Ingresá un stock válido (0 o mayor).", "error");
        return;
    }

    const nuevoProducto = new Producto(contadorId, nombre, precio, categoria, stock);
    contadorId = contadorId + 1;
    catalogoProductos.push(nuevoProducto);

    guardarEstadoEnStorage();
    formProducto.reset();
    inputBusqueda.value = "";
    renderizarProductos(catalogoProductos);
    mostrarFeedback("Producto '" + nuevoProducto.nombre + "' guardado en catálogo.", "exito");
}

// Filtra el catálogo según lo escrito en el buscador
function manejarBusqueda() {
    const textoBuscado = inputBusqueda.value.trim().toLowerCase();

    const filtrados = catalogoProductos.filter((producto) => {
        const coincideNombre = producto.nombre.toLowerCase().includes(textoBuscado);
        const coincideCategoria = producto.categoria.toLowerCase().includes(textoBuscado);
        return coincideNombre || coincideCategoria;
    });

    renderizarProductos(filtrados);
}

// Suma una unidad al carrito, descuenta stock y persiste
function agregarUnidadAlCarrito(idProducto) {
    const producto = catalogoProductos.find((item) => item.id === idProducto);

    if (producto === undefined) {
        return;
    }

    if (producto.stock <= 0) {
        mostrarFeedback("No queda stock disponible de '" + producto.nombre + "'.", "error");
        return;
    }

    producto.stock = producto.stock - 1;
    const precioConIva = producto.calcularPrecioConIva();
    const itemEnCarrito = carritoCompras.find((item) => item.id === idProducto);

    if (itemEnCarrito !== undefined) {
        itemEnCarrito.cantidad = itemEnCarrito.cantidad + 1;
        itemEnCarrito.subtotal = itemEnCarrito.cantidad * precioConIva;
    } else {
        carritoCompras.push({
            id: producto.id,
            nombre: producto.nombre,
            cantidad: 1,
            subtotal: precioConIva
        });
    }

    guardarEstadoEnStorage();
    manejarBusqueda();
    renderizarCarrito();
    mostrarFeedback("Agregaste 1 unidad de '" + producto.nombre + "' al carrito.", "exito");
}

// Elimina un producto del catálogo, lo quita del carrito y actualiza Storage
function eliminarProductoDelCatalogo(idProducto) {
    const indiceCatalogo = catalogoProductos.findIndex((item) => item.id === idProducto);

    if (indiceCatalogo === -1) {
        return;
    }

    const { nombre } = catalogoProductos[indiceCatalogo];
    catalogoProductos.splice(indiceCatalogo, 1);

    const indiceCarrito = carritoCompras.findIndex((item) => item.id === idProducto);
    if (indiceCarrito !== -1) {
        carritoCompras.splice(indiceCarrito, 1);
    }

    guardarEstadoEnStorage();
    manejarBusqueda();
    renderizarCarrito();
    mostrarFeedback("Se eliminó '" + nombre + "' del catálogo y del almacenamiento.", "exito");
}

// Detecta clics en los botones dinámicos usando optional chaining (?.)
function manejarClickCatalogo(event) {
    const idTexto = event.target?.getAttribute("data-id");
    const idProducto = parseInt(idTexto);

    if (isNaN(idProducto)) {
        return;
    }

    if (event.target.classList.contains("btn-comprar")) {
        agregarUnidadAlCarrito(idProducto);
    }

    if (event.target.classList.contains("btn-eliminar")) {
        eliminarProductoDelCatalogo(idProducto);
    }
}

// Vacía el carrito, devuelve el stock y actualiza Storage
function vaciarCarrito() {
    if (carritoCompras.length === 0) {
        mostrarFeedback("El carrito ya se encuentra vacío.", "error");
        return;
    }

    carritoCompras.forEach((itemCarrito) => {
        const producto = catalogoProductos.find((prod) => prod.id === itemCarrito.id);
        if (producto !== undefined) {
            producto.stock = producto.stock + itemCarrito.cantidad;
        }
    });

    carritoCompras.splice(0, carritoCompras.length);
    localStorage.removeItem(CLAVE_CARRITO);
    guardarEstadoEnStorage();
    manejarBusqueda();
    renderizarCarrito();
    mostrarFeedback("Se vació el carrito y se restauró el stock.", "exito");
}

// Finaliza la compra manteniendo el stock descontado y limpiando el carrito
function confirmarCompra() {
    if (carritoCompras.length === 0) {
        mostrarFeedback("Agregá al menos un producto antes de confirmar.", "error");
        return;
    }

    carritoCompras.splice(0, carritoCompras.length);
    localStorage.removeItem(CLAVE_CARRITO);
    guardarEstadoEnStorage();
    renderizarCarrito();
    mostrarFeedback("Compra confirmada con éxito. Stock actualizado.", "exito");
}

// Limpia localStorage y vuelve a los datos iniciales
function restaurarDatosIniciales() {
    localStorage.removeItem(CLAVE_CATALOGO);
    localStorage.removeItem(CLAVE_CARRITO);
    localStorage.removeItem(CLAVE_CONTADOR_ID);

    catalogoProductos = cargarCatalogoInicial();
    carritoCompras = [];
    contadorId = 6;
    inputBusqueda.value = "";

    guardarEstadoEnStorage();
    renderizarProductos(catalogoProductos);
    renderizarCarrito();
    mostrarFeedback("Datos restaurados a los valores iniciales.", "exito");
}

// Eventos
formProducto.addEventListener("submit", manejarAgregarProducto);
inputBusqueda.addEventListener("keyup", manejarBusqueda);
contenedorItems.addEventListener("click", manejarClickCatalogo);
btnVaciar.addEventListener("click", vaciarCarrito);
btnConfirmar.addEventListener("click", confirmarCompra);
btnResetStorage.addEventListener("click", restaurarDatosIniciales);

// Carga inicial
guardarEstadoEnStorage();
renderizarProductos(catalogoProductos);
renderizarCarrito();
