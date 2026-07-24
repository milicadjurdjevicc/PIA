import express from "express";
import { AdController } from "../controllers/adController";

const adRouter = express.Router();

adRouter
    .route("/getAll")
    .get((req, res) => new AdController().getAll(req, res))

adRouter
    .route("/insert")
    .post((req, res) => new AdController().insert(req, res))

adRouter
    .route("/update")
    .post((req, res) => new AdController().update(req, res))

export default adRouter;