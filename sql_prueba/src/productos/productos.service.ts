import type { Prisma, producto } from '../generated/prisma/client.js';
import { prisma } from '../prisma.js';
import { AppError } from '../shared/app-error.js';

export async function listarProductos(
    conStock?: 'si' | 'no',
    precioMax?: number
): Promise<producto[]> {
    const where: Prisma.productoWhereInput = {};

    if (conStock === 'si') {
        where.stock = { gt: 0 };
    } else if (conStock === 'no') {
        where.stock = { equals: 0 };
    }

    if (precioMax !== undefined) {
        where.precio = { lte: precioMax };
    }

    return prisma.producto.findMany({
        where,
        orderBy: { id: 'asc' }
    });
}

export async function buscarProducto(id: number): Promise<producto> {
    const producto = await prisma.producto.findUnique({
        where: { id }
    });

    if (producto === null) {
        throw new AppError(404, 'Producto no encontrado');
    }

    return producto;
}

export async function crearProducto(
    datos: Prisma.productoCreateInput
): Promise<producto> {
    return prisma.producto.create({ data: datos });
}

export async function actualizarProducto(
    id: number,
    cambios: Prisma.productoUpdateInput
): Promise<producto> {
    return prisma.producto.update({
        where: { id },
        data: cambios
    });
}

export async function eliminarProducto(id: number): Promise<void> {
    await prisma.producto.delete({ where: { id } });
}