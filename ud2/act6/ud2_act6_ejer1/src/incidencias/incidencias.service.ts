import axios from "axios";

import type { Incidencia, nuevaIncidencia, incidenciaSinId,  } from "./incidencia.js";
import { AppError } from "../shared/app-error.js";
import { prioridad, cambioEstado, estado, Filtros } from "./incidencias.schemas.js";
import { config } from "../config.js";

export function calcularPrioridad(impacto: number, urgencias: number): prioridad {

    const puntacion = impacto + urgencias

    if(puntacion >= 5 ) {
        return "alta"
    } else if (puntacion == 4) {
        return "media"
    } else {
        return "baja"
    }

}

export async function listarIncidencia(filtros: Filtros = {}): Promise<Incidencia[]>
{
  const respuesta = await axios.get<Incidencia[]>(
    config.incidenciasUrl,
    { validateStatus: () => true }
  );

  if (respuesta.status !== 200)
  {
    throw new AppError(502, 'Error en el servicio externo');
  }

  let incidencias = respuesta.data

  if (filtros.estado) {
    incidencias = incidencias.filter(incidencia => incidencia.estado === filtros.estado)
  }

  if (filtros.prioridad) {
    incidencias = incidencias.filter(incidencia => incidencia.prioridad === filtros.prioridad)
  }

  return incidencias;
}

export async function buscarIncidencia(id: number): Promise<Incidencia>
{
  const respuesta = await axios.get<Incidencia>(
    `${config.incidenciasUrl}/${id}`,
    { validateStatus: () => true }
  );

  if (respuesta.status === 404)
  {
    throw new AppError(404, 'Incidencia no encontrada');
  }

  if (respuesta.status !== 200)
  {
    throw new AppError(502, 'Error en el servicio externo');
  }

  return respuesta.data;
}

export async function crearIncidencia(datos: nuevaIncidencia) {

    const incidencia: incidenciaSinId = {
        titulo: datos.titulo,
        departamento: datos.departamento,
        impacto: datos.impacto,
        urgencia: datos.urgencia,
        prioridad: calcularPrioridad(datos.impacto, datos.urgencia),
        estado: "pendiente"
    }

  const respuesta = await axios.post<Incidencia>(
    config.incidenciasUrl,
    incidencia,
    { validateStatus: () => true }
  );

  if (respuesta.status !== 201)
  {
    throw new AppError(502, 'Error en el servicio externo');
  }

  return respuesta.data;

}

export async function actualizarIncidencia(id: number, datos: nuevaIncidencia): Promise<Incidencia> {
  
    const respuesta = await buscarIncidencia(id)

    const incidencia: incidenciaSinId = {
        titulo: datos.titulo,
        departamento: datos.departamento,
        impacto: datos.impacto,
        urgencia: datos.urgencia,
        prioridad: calcularPrioridad(datos.impacto, datos.urgencia),
        estado: respuesta.estado
    }

  const answer = await axios.put<Incidencia>(
    `${config.incidenciasUrl}/${id}`,
    incidencia,
    { validateStatus: () => true }
  );
  
  if (answer.status !== 200)
  {
    throw new AppError(502, 'Error en el servicio externo');
  }

  return answer.data
}

export async function cambiarEstado(id: number, nuevoEstado: estado): Promise<Incidencia> {
  
    const respuesta = await buscarIncidencia(id)

    if (respuesta.estado === "pendiente" && nuevoEstado === "en_proceso") {
        respuesta.estado = nuevoEstado;
    } else if (respuesta.estado === "en_proceso" && nuevoEstado === "resuelta") {
        respuesta.estado = nuevoEstado;
    } else {
        throw new AppError(409, "Cambio de estado no permitido");
    }

  const answer = await axios.put<Incidencia>(
    `${config.incidenciasUrl}/${id}`,
    respuesta,
    { validateStatus: () => true }
  );
  
  if (answer.status !== 200)
  {
    throw new AppError(502, 'Error en el servicio externo');
  }

  return answer.data
}

export async function eliminarIncidencia(id: number): Promise<void> {
  
  const respuesta = await buscarIncidencia(id)

    if (respuesta.estado !== "resuelta") {
        throw new AppError(409, "Solo se pueden eliminar incidencias resueltas");
    }

  const answer = await axios.delete<Incidencia>(
    `${config.incidenciasUrl}/${id}`,
    { validateStatus: () => true }
  );
  
    if (answer.status !== 200 && answer.status !== 204) {
        throw new AppError(502, "Error en el servicio externo");
    }
}

export async function resumen() {

    const incidencias = await listarIncidencia()

    return {
        totalIncidencias: incidencias.length,
        pendientes: incidencias.filter(incidencia => incidencia.estado === "pendiente").length,
        enProceso: incidencias.filter(incidencia => incidencia.estado === "en_proceso").length,
        resueltas: incidencias.filter(incidencia => incidencia.estado === "resuelta").length,
        prioridadAlta: incidencias.filter(incidencia => incidencia.prioridad === "alta").length,
    };
}