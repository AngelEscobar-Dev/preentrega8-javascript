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

// Productos iniciales
const catalogoProductos = [
    new Producto(1, "Teclado mecánico", 25000, "Periféricos", 10),
    new Producto(2, "Mouse inalámbrico", 15000, "Periféricos", 15),
    new Producto(3, "Monitor 24''", 120000, "Pantallas", 5),
    new Producto(4, "Auriculares", 40000, "Audio", 8),
    new Producto(5, "Webcam HD", 30000, "Video", 4)
];

const carritoCompras = [];
let contadorId = 6;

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

// Muestra mensajes en pantalla
function mostrarFeedback(texto, tipo) {
    mensajeFeedback.textContent = texto;
    mensajeFeedback.className = "mensaje-feedback";

    if (tipo === "exito") {
        mensajeFeedback.classList.add("mensaje-exito");
    } else {
        mensajeFeedback.classList.add("mensaje-error");
    }
}

// Dibuja las tarjetas de productos
function renderizarProductos(lista) {
    contenedorItems.innerHTML = "";

    if (lista.length === 0) {
        contenedorItems.innerHTML = '<p class="texto-vacio">No se encontraron productos para mostrar.</p>';
        return;
    }

    lista.forEach((producto) => {
        const tarjeta = document.createElement("div");
        tarjeta.className = "tarjeta-producto";

        tarjeta.innerHTML = `
            <div class="info-producto">
                <h3>${producto.nombre}</h3>
                <p>Categoría: ${producto.categoria} | Precio: $${producto.precio} (c/IVA: $${producto.calcularPrecioConIva().toFixed(0)}) | Stock: ${producto.stock}</p>
            </div>
            <div class="acciones-producto">
                <button type="button" class="btn-comprar" data-id="${producto.id}">Comprar</button>
                <button type="button" class="btn-eliminar" data-id="${producto.id}">Eliminar</button>
            </div>
        `;

        contenedorItems.appendChild(tarjeta);
    });
}

// Dibuja el carrito y calcula el total
function renderizarCarrito() {
    contenedorCarrito.innerHTML = "";

    if (carritoCompras.length === 0) {
        contenedorCarrito.innerHTML = '<p class="texto-vacio">El carrito está vacío.</p>';
        totalCarrito.textContent = "Total (IVA incluido): $0";
        return;
    }

    carritoCompras.forEach((item) => {
        const fila = document.createElement("div");
        fila.className = "item-carrito";
        fila.innerHTML = `
            <span>${item.nombre} (x${item.cantidad})</span>
            <span>Subtotal c/IVA: $${item.subtotal.toFixed(0)}</span>
        `;
        contenedorCarrito.appendChild(fila);
    });

    const total = carritoCompras.reduce((acumulador, item) => acumulador + item.subtotal, 0);
    totalCarrito.textContent = "Total (IVA incluido): $" + total.toFixed(0);
}

// Agrega un producto nuevo desde el formulario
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

    formProducto.reset();
    inputBusqueda.value = "";
    renderizarProductos(catalogoProductos);
    mostrarFeedback("Producto '" + nuevoProducto.nombre + "' agregado al catálogo.", "exito");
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

// Suma una unidad al carrito y resta stock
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

    manejarBusqueda();
    renderizarCarrito();
    mostrarFeedback("Agregaste 1 unidad de '" + producto.nombre + "' al carrito.", "exito");
}

// Elimina un producto del catálogo y también del carrito si estaba cargado
function eliminarProductoDelCatalogo(idProducto) {
    const indiceCatalogo = catalogoProductos.findIndex((item) => item.id === idProducto);

    if (indiceCatalogo === -1) {
        return;
    }

    const eliminado = catalogoProductos[indiceCatalogo];
    catalogoProductos.splice(indiceCatalogo, 1);

    const indiceCarrito = carritoCompras.findIndex((item) => item.id === idProducto);
    if (indiceCarrito !== -1) {
        carritoCompras.splice(indiceCarrito, 1);
    }

    manejarBusqueda();
    renderizarCarrito();
    mostrarFeedback("Se eliminó '" + eliminado.nombre + "' del catálogo.", "exito");
}

// Detecta clics en los botones de cada tarjeta
function manejarClickCatalogo(event) {
    const idProducto = parseInt(event.target.getAttribute("data-id"));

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

// Vacía el carrito y devuelve el stock al catálogo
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
    manejarBusqueda();
    renderizarCarrito();
    mostrarFeedback("Se vació el carrito y se restauró el stock.", "exito");
}

// Eventos
formProducto.addEventListener("submit", manejarAgregarProducto);
inputBusqueda.addEventListener("keyup", manejarBusqueda);
contenedorItems.addEventListener("click", manejarClickCatalogo);
btnVaciar.addEventListener("click", vaciarCarrito);

// Carga inicial
renderizarProductos(catalogoProductos);
renderizarCarrito();
