import express from "express";
import { TrainerSportController } from "../controllers/trainerSportController";
const stRouter = express.Router()

stRouter
    .route("/getSports")
    .get((req, res) => new TrainerSportController().getSports(req, res))

stRouter
    .route("/getTrainers")
    .get((req, res) => new TrainerSportController().getTrainers(req, res))

stRouter
    .route("/getActiveTrainers")
    .get((req, res) => new TrainerSportController().getActiveTrainers(req, res))

stRouter
    .route("/insertSport")
    .post((req, res) => new TrainerSportController().insertSport(req, res))

stRouter
    .route("/insertTrainer")
    .post((req, res) => new TrainerSportController().insertTrainer(req, res))

stRouter
    .route("/updateTrainer")
    .post((req, res) => new TrainerSportController().updateTrainer(req, res))

stRouter
    .route("/existTrainer")
    .post((req, res) => new TrainerSportController().existTrainer(req, res))

export default stRouter