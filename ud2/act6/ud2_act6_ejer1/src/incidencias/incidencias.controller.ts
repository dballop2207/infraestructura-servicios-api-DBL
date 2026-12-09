import type { Request, Response } from "express";

import { buscarIncidencia, listarIncidencia, crearIncidencia, actualizarIncidencia, cambiarEstado, eliminarIncidencia, resumen } from "./incidencias.service.js";
import { nuevaIncidenciaPrueba, idIndicencia, cambioEstado, filtrosIncidencias } from "./incidencias.schemas.js";

export async function listar(req: Request, res: Response): Promise<void> {
  const filtros = filtrosIncidencias.safeParse(req.query);
  if (!filtros.success) {
    res.status(400).json({
      error: {
        mensaje: 'Filtros de búsqueda incorrectos',
        detalles: filtros.error.issues
      }
    });
    return;
  }

  const incidencias = await listarIncidencia(filtros.data);
  res.status(200).json(incidencias);
}

export async function obtenerUno(req: Request, res: Response): Promise<void> {
  const id = idIndicencia.safeParse(req.params.id);
  if (!id.success) {
    res.status(400).json({
      error: {
        mensaje: 'Identificador incorrecto',
        detalles: id.error.issues
      }
    });
    return;
  }

  const incidencia = await buscarIncidencia(id.data);
  res.status(200).json(incidencia);
}

export async function crear(req: Request, res: Response): Promise<void> {
  const resultado = nuevaIncidenciaPrueba.safeParse(req.body);
  if (!resultado.success) {
    res.status(400).json({
      error: {
        mensaje: 'Datos del cuerpo incorrectos',
        detalles: resultado.error.issues
      }
    });
    return;
  }

  const incidencia = await crearIncidencia(resultado.data);
  res.status(201).json(incidencia);
}

export async function actualizar(req: Request, res: Response): Promise<void> {
  const id = idIndicencia.safeParse(req.params.id);
  if (!id.success) {
    res.status(400).json({
      error: {
        mensaje: 'Identificador incorrecto',
        detalles: id.error.issues
      }
    });
    return;
  }

  const resultado = nuevaIncidenciaPrueba.safeParse(req.body);
  if (!resultado.success) {
    res.status(400).json({
      error: {
        mensaje: 'Datos del cuerpo incorrectos',
        detalles: resultado.error.issues
      }
    });
    return;
  }

  const incidencia = await actualizarIncidencia(id.data, resultado.data);
  res.status(200).json(incidencia);
}

export async function estado(req: Request, res: Response): Promise<void> {
  const id = idIndicencia.safeParse(req.params.id);
  if (!id.success) {
    res.status(400).json({
      error: {
        mensaje: 'Identificador incorrecto',
        detalles: id.error.issues
      }
    });
    return;
  }

  const resultado = cambioEstado.safeParse(req.body);
  if (!resultado.success) {
    res.status(400).json({
      error: {
        mensaje: 'Datos del cuerpo incorrectos',
        detalles: resultado.error.issues
      }
    });
    return;
  }

  const incidencia = await cambiarEstado(id.data, resultado.data.estado);
  res.status(200).json(incidencia);
}

export async function eliminar(req: Request, res: Response): Promise<void> {
  const id = idIndicencia.safeParse(req.params.id);
  if (!id.success) {
    res.status(400).json({
      error: {
        mensaje: 'Identificador incorrecto',
        detalles: id.error.issues
      }
    });
    return;
  }

  await eliminarIncidencia(id.data);
  res.status(204).send();
}

export async function obtenerResumen(_req: Request, res: Response): Promise<void> {
  const datos = await resumen();
  res.status(200).json(datos);
}