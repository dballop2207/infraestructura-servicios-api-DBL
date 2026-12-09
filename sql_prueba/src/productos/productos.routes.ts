import { Router } from "express";
import { listar, obtenerUno, crear, actualizar, eliminar } from "./productos.controller.js";

export const router = Router();

router.get("/", listar);
router.get("/:id", obtenerUno);
router.post("/", crear);
router.patch("/:id", actualizar);
router.delete("/:id", eliminar);