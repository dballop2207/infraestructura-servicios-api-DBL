import { Router } from "express";
import { listar, obtenerUno, crear, actualizar, estado, eliminar, obtenerResumen } from "./incidencias.controller.js";

export const router = Router();

router.get("/", listar);
router.get("/resumen", obtenerResumen);
router.get("/:id", obtenerUno);
router.post("/", crear);
router.put("/:id", actualizar);
router.patch("/:id/estado", estado);
router.delete("/:id", eliminar);