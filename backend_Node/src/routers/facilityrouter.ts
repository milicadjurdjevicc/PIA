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

facilityRouter
    .route("/getForEmployee")
    .post((req, res) => new facilityController().getForEmployee(req, res))

facilityRouter
    .route("/getResources")
    .post((req, res) => new facilityController().getResources(req, res))

facilityRouter
    .route("/insertResource")
    .post((req, res) => new facilityController().insertResource(req, res))


export default facilityRouter;
