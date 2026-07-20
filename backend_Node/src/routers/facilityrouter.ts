import express from "express";
import { facilityController } from "../controllers/facilityController";
const facilityRouter = express.Router();

facilityRouter
    .route("/getAll")
    .get((req, res) => new facilityController().getAll(req, res))

facilityRouter
    .route("/getUnapproved")
    .get((req, res) => new facilityController().getUnapproved(req, res))

facilityRouter
    .route("/update")
    .post((req, res) => new facilityController().update(req, res))

facilityRouter
    .route("/insert")
    .post((req, res) => new facilityController().insert(req, res))

facilityRouter
    .route("/exist")
    .post((req, res) => new facilityController().existing(req, res))

facilityRouter
    .route("/getByMB")
    .post((req, res) => new facilityController().getByMB(req, res))


export default facilityRouter;
