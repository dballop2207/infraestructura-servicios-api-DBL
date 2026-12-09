/*import express from "express";
const app = express();

const PORT = 3000;

app.get("/", (req, res) => {
    res.send("Hola mundo");
});

import type { Prisma } from './generated/prisma/client.js';
import { prisma } from './prisma.js';

// Constante productos que espera a que obtenga varios registros
// de la tabla productos para luego iniciarlo
const productos = await prisma.producto.findMany();
console.table(productos);

// Constante productos que espera a que obtenga varios registros
// de la tabla productos pero solo ciertos valores para luego iniciarlo
const productos2 = await prisma.producto.findMany({
    select: { id: true, nombre: true }
});
console.table(productos2);
*/
// Constante productos que espera a que obtenga varios registros
// de la tabla productos con un orden.
/*const productos3 = await prisma.producto.findMany({
    orderBy: { nombre: 'asc' }
});
console.table(productos3);
*/
// Constante productos que espera a que obtenga un producto específico
// Si ponemos un Id que no existe no sale un undefined sino un null.
/*const producto = await prisma.producto.findUnique({
    where: { id: 1 }
});
console.table(producto);
*/
// Constante que coje todos los registros de productos que
// sean mayores que 0 y que el precio sea menor igual que 100
/*const productos4 = await prisma.producto.findMany({
    where: {
        stock: { gt: 0 },
        precio: { lte: 100 }
    }
});
console.table(productos4);
*/

// Estos son filtro dinamicos.

// Primero se genera el tipo Prisma.productoWhereInput, que describe los campos
// y operadores admitidos en el where de nuestro modelo.
/*const where: Prisma.productoWhereInput = {}; //Comienza estando vacio porque representa una consulta sin filtros.
where.precio = { lte: 100 };
where.nombre = { contains: 'a' };

const productos5 = await prisma.producto.findMany({ where });
console.table(productos5);
*/
//Crear producto con prisma
/*const producto6 = await prisma.producto.create({
    data: {
        nombre: 'Pantalla 60 Hz',
        precio: 79.99,
        stock: 10
    }
});
console.table(producto6)*/
/*
const producto7 = await prisma.producto.update({
    where: { nombre: 'Raton de prueba' },
    data: { precio: 29.99 }
});
console.table(producto7);

const producto8 = await prisma.producto.delete({
    where: { nombre: 'Raton de prueba' }
});
console.table(producto8);

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});*/

import express from "express";
import { config } from './config.js';
import { errorHandler } from "./middleware/error-handler.js";
import { router } from "./productos/productos.routes.js";

const app = express();

app.use(express.json());
app.use('/api/productos',router);
app.use(errorHandler);

app.listen(config.port, "0.0.0.0", () => {
    console.log(`Servidor iniciado en http://localhost:${config.port}`);
});