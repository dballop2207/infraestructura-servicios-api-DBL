import express from "express";
import { config } from "./config.js";
import { errorHandler } from "./middleware/error-handler.js";
import { router } from "./incidencias/incidencias.routes.js";

const app = express();

app.use(express.static("public"));

app.use(express.json());
app.use("/api/incidencias", router);
app.use(errorHandler);

app.get("/", (_req, res) => {
  res.redirect("/index.html");
});

app.listen(config.port, "0.0.0.0", () => {
  console.log(`Servidor iniciado en http://localhost:${config.port}`);
});