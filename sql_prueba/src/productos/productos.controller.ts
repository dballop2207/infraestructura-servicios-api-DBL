import type { Request, Response } from 'express';
import { z } from 'zod';
import { buscarProducto, listarProductos, crearProducto,
    actualizarProducto, eliminarProducto } from './productos.service.js';
import { AppError } from '../shared/app-error.js';

const filtrosSchema = z.strictObject({
    conStock: z.enum(['si', 'no']).optional(),
    precioMax: z.coerce.number().nonnegative().optional()
});

const idSchema = z.strictObject({
    id: z.coerce.number().int().positive()
});

const nuevoProductoSchema = z.strictObject({
    nombre: z.string().trim().min(1).max(100),
    precio: z.number().positive(),
    stock: z.number().int().nonnegative()
}).strict();

const cambiosProductoSchema = nuevoProductoSchema.partial();

export async function listar(req: Request, res: Response): Promise<void>
{
    const resultado = filtrosSchema.safeParse(req.query);
    if (!resultado.success)
    {
        throw new AppError(400, 'Filtros de búsqueda no válidos');
    }

    const { conStock, precioMax } = resultado.data;
    const productos = await listarProductos(conStock, precioMax);
    res.status(200).json(productos);
}

export async function obtenerUno(req: Request, res: Response): Promise<void>
{
    const resultado = idSchema.safeParse(req.params);
    if (!resultado.success)
    {
        throw new AppError(400, 'El id debe ser un número entero positivo');
    }

    const { id } = resultado.data;
    const producto = await buscarProducto(id);
    res.status(200).json(producto);
}

export async function crear(req: Request, res: Response): Promise<void> {
    const resultado = nuevoProductoSchema.safeParse(req.body);
    if (!resultado.success) {
        throw new AppError(400, 'Datos del producto no válidos');
    }

    const producto = await crearProducto(resultado.data);
    res.status(201).json(producto);
}

export async function actualizar(req: Request, res: Response): Promise<void> {
    const resultadoId = idSchema.safeParse(req.params);
    if (!resultadoId.success) {
        throw new AppError(400, 'El id debe ser un número entero positivo');
    }

    const resultado = cambiosProductoSchema.safeParse(req.body);
    if (!resultado.success) {
        throw new AppError(400, 'Datos de actualización no válidos');
    }

    const producto = await actualizarProducto(resultadoId.data.id, resultado.data);
    res.status(200).json(producto);
}

export async function eliminar(req: Request, res: Response): Promise<void> {
    const resultado = idSchema.safeParse(req.params);
    if (!resultado.success) {
        throw new AppError(400, 'El id debe ser un número entero positivo');
    }

    await eliminarProducto(resultado.data.id);
    res.status(204).send();
}