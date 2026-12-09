export interface Incidencia {
    id: number,
    titulo: string,
    departamento: string,
    impacto: number,
    urgencia: number,
    prioridad: string,
    estado: string
}

export type nuevaIncidencia = Omit<Incidencia, "id" | "prioridad" | "estado">; //Esto lo manda el cliente
export type incidenciaSinId = Omit<Incidencia, "id">;                          //Esto m0ckly