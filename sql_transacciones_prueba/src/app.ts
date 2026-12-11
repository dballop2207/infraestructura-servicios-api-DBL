import express from "express";

import { prisma } from './prisma.js';

const app = express();

const PORT = 3000;

// Con "include" podemos indicar los campos
// relacionados que queremos mostrar.

const productos = await prisma.producto.findMany({
    include: { categoria: true }
});
console.dir(productos, { depth: null, colors: true });

// Con "select" podemos limitar
// los campos de la categoría

const productos2 = await prisma.producto.findMany({
    include: {
        categoria: { select: { id: true, nombre: true } }
    }
});
console.dir(productos2, { depth: null, colors: true });

//También la podemos limitar a los campos del producto

const productos3 = await prisma.producto.findMany({
    select: {
        nombre: true,
        precio: true,
        categoria: { select: { nombre: true } }
    }
});
console.dir(productos3, { depth: null, colors: true });

// Se puede filtrar por un campo sin conocer su identificador

const productos4 = await prisma.producto.findMany({
    where: {
        categoria: { is: { nombre: 'Informática' } }
    }
});
console.dir(productos4, { depth: null, colors: true });

// Para obtener las categorías que tengan algún producto sin stock:

const categorias = await prisma.categoria.findMany({
    where: {
        producto: { some: { stock: 0 } }
    }
});
console.dir(categorias, { depth: null, colors: true });

// Si queremos recuperar todas las categorías, pero incluir únicamente los productos con stock:

const categorias1 = await prisma.categoria.findMany({
    include: {
        producto: { where: { stock: { gt: 0 } } }
    }
});
console.dir(categorias1, { depth: null, colors: true });

// Utilizamos connect para relacionar el nuevo 
// producto con un registro que ya existe:

const producto = await prisma.producto.create({
    data: {
        nombre: 'Webcam',
        precio: 49.99,
        stock: 6,
        categoria: { connect: { nombre: 'Informática' } }
    },
    include: { categoria: true }
});
console.dir(producto, { depth: null, colors: true });

// En este caso modificamos la categoría a Oficina que tiene el código 2.

const producto1 = await prisma.producto.update({
    where: { nombre: 'Webcam' },
    data: {
        categoria: { connect: { nombre: 'Oficina' } }
    }
});
console.dir(producto1, { depth: null, colors: true });

// También podemos crear una categoría junto con su primer producto:

const categoria = await prisma.categoria.create({
    data: {
        nombre: 'Audio',
        producto: {
            create: { nombre: 'Altavoz', precio: 39.99, stock: 5 }
        }
    },
    include: { producto: true }
});
console.dir(categoria, { depth: null, colors: true });

// El método count() devuelve un número, no un array de registros.

const total = await prisma.producto.count({
    where: { activo: true }
});

console.log(total);

// El método aggregate() permite realizar cálculos sobre un conjunto de registros.
// Por ejemplo, queremos obtener información estadística de nuestro catálogo.

const resultado = await prisma.producto.aggregate({
    _count: { id: true },
    _sum: { stock: true },
    _avg: { precio: true },
    _min: { precio: true },
    _max: { precio: true }
});

console.dir(resultado, { depth: null, colors: true });

// Mientras que aggregate() calcula resultados sobre un conjunto de 
// registros, groupBy() permite obtener resultados por cada grupo de registros.
//
// Supongamos que queremos obtener el número de productos y el stock total de cada categoría.

const resultado1 = await prisma.producto.groupBy({
    by: ['categoriaId'],
    _count: { id: true },
    _sum: { stock: true }
});

console.dir(resultado1, { depth: null, colors: true });

// Al igual que en SQL, podemos filtrar los registros 
// antes de agruparlos o filtrar los grupos una vez calculados.
//
// Por ejemplo, queremos obtener las categorías cuyo stock total 
// de productos activos sea superior a 10 unidades.

const resultado2 = await prisma.producto.groupBy({
    by: ['categoriaId'],
    where: { activo: true },
    _sum: { stock: true },
    having: {
        stock: { _sum: { gt: 10 } }
    }
});

console.dir(resultado2, { depth: null, colors: true });

// Prisma también permite obtener el número de registros relacionados 
// sin necesidad de recuperar todos sus datos.
//
// Por ejemplo, queremos obtener las categorías 
// y el número de productos de cada una.

const categorias2 = await prisma.categoria.findMany({
    include: {
        _count: {
            select: { producto: true }
        }
    }
});

console.dir(categorias2, { depth: null, colors: true });

// Supongamos que queremos obtener el nombre de cada categoría, 
// el número de productos y el stock total.

const resultado3 = await prisma.$queryRaw`
    SELECT
        c.nombre,
        COUNT(p.id)::int AS total,
        COALESCE(SUM(p.stock), 0)::int AS stock
    FROM categoria c
    LEFT JOIN producto p
        ON p."categoriaId" = c.id
    GROUP BY c.id, c.nombre
    ORDER BY c.id
`;

console.dir(resultado3, { depth: null, colors: true });

// Podemos incorporar variables de TypeScript dentro de nuestras consultas SQL.
// Por ejemplo, recuperar los productos de una determinada categoría:

const categoriaId = 1;

const productos5 = await prisma.$queryRaw`
    SELECT *
    FROM producto
    WHERE "categoriaId" = ${categoriaId}
`;

console.dir(productos5, { depth: null, colors: true });

// A diferencia de los métodos habituales de Prisma, $queryRaw no conoce
// automáticamente la estructura exacta de los registros devueltos.
// 
// Podemos indicar el tipo esperado mediante TypeScript.

type ResumenCategoria = {
    nombre: string;
    total: number;
    stock: number;
};

const resultado4 = await prisma.$queryRaw<ResumenCategoria[]>`
    SELECT
        c.nombre,
        COUNT(p.id)::int AS total,
        COALESCE(SUM(p.stock), 0)::int AS stock
    FROM categoria c
    LEFT JOIN producto p
        ON p."categoriaId" = c.id
    GROUP BY c.id, c.nombre
    ORDER BY c.id
`;

console.dir(resultado4, { depth: null, colors: true });

// El método $executeRaw permite ejecutar instrucciones SQL como INSERT, UPDATE o DELETE.
// Por ejemplo, desactivar todos los productos de una categoría:
// 
// Este método devuelve el número de filas afectadas, no los registros modificados.

const categoriaId1 = 1;

const afectados = await prisma.$executeRaw`
    UPDATE producto
    SET activo = false
    WHERE "categoriaId" = ${categoriaId1}
`;

console.log('Registros afectados:', afectados);

//Esto lo usamos para actualziar los datos
// En este caso decrementamos el stock del producto.

await prisma.producto.update({
    where: { id: 1 },
    data: { stock: { decrement: 1 } }
});

await prisma.producto.update({
    where: { id: 2 },
    data: { stock: { decrement: 2 } }
});

// Para evitar este problema, agrupamos las 
// operaciones en un array mediante $transaction().

await prisma.$transaction([
    prisma.producto.update({
        where: { id: 1 },
        data: { stock: { decrement: 1 } }
    }),
    prisma.producto.update({
        where: { id: 2 },
        data: { stock: { decrement: 2 } }
    })
]);

// Vamos a provocar un error intentando actualizar 
// un producto que no existe (id: 999).

await prisma.$transaction([
    prisma.producto.update({
        where: { id: 1 },
        data: { stock: { decrement: 1 } }
    }),
    prisma.producto.update({
        where: { id: 999 },
        data: { stock: { decrement: 2 } }
    })
]);

// app.get("/", (req, res) => {
//     res.send("Hola mundo");
// });

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});