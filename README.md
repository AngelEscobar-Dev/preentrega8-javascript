# Pre-entrega 8 - Simulador de Tienda (DOM y LocalStorage)

Proyecto correspondiente al Módulo 8 del curso de JavaScript en Coderhouse.

## Qué hace el simulador
- Persiste el catálogo de productos, las cantidades en stock, el carrito de compras y el contador de IDs en `localStorage` mediante `JSON.stringify()` y `JSON.parse()`.
- Mantiene todos los cambios tras recargar la página (`F5`).
- Utiliza operadores modernos (`? :`, `??` y `?.`) y desestructuración de objetos para leer y renderizar propiedades.
- Permite agregar productos, filtrar por teclado, comprar unidades, eliminar ítems, vaciar el carrito (restaurando stock), confirmar la compra y restaurar el almacenamiento inicial.
- Toda la interacción se resuelve en el DOM sin `prompt`, `alert` ni `console`.

## Estructura del proyecto
- `index.html`: estructura HTML en la raíz.
- `css/style.css`: estilos del simulador.
- `js/main.js`: lógica de persistencia con `localStorage`, renderizado dinámico y eventos.

## Checklist de pruebas realizadas
- Agregar producto, recargar página (`F5`) y comprobar persistencia.
- Agregar productos al carrito, recargar (`F5`) y verificar que se mantienen unidades y stock descontado.
- Eliminar producto del catálogo y comprobar que desaparece de pantalla, carrito y `localStorage`.
- Vaciar carrito (devuelve stock) vs Confirmar compra (mantiene stock descontado y limpia carrito).
- Restaurar datos iniciales mediante `localStorage.removeItem()`.
