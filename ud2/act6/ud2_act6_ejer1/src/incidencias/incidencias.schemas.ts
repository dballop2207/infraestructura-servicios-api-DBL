import z from "zod";

export const nuevaIncidenciaPrueba = z.strictObject({
    titulo: z.string().trim().min(5).max(100),
    departamento: z.string().trim().min(2).max(50),
    impacto: z.number().int().positive().min(1).max(3),
    urgencia: z.number().int().positive().min(1).max(3),
})

export const idIndicencia = z.coerce.number().int().positive()

export const prioridadIncidencia = z.enum(["baja", "media", "alta"])
export const estadoIncidencia = z.enum(["pendiente", "en_proceso", "resuelta"])

export type prioridad = z.infer<typeof prioridadIncidencia>
export type estado = z.infer<typeof estadoIncidencia>

export const cambioEstado = z.strictObject({
    estado: estadoIncidencia
})

export const filtrosIncidencias = z.strictObject({
    estado: estadoIncidencia.optional(),
    prioridad: prioridadIncidencia.optional(),
})

export type Filtros = z.infer<typeof filtrosIncidencias>