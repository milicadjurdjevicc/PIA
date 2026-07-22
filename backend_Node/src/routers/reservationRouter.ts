import express from "express";
import { ReservationController } from "../controllers/reservationController";

const reservationRouter = express.Router();

reservationRouter
	.route("/getByFacilityAndCourt")
	.post((req, res) => new ReservationController().getByFacilityAndCourt(req, res));

reservationRouter
	.route("/reserve")
	.post((req, res) => new ReservationController().reserve(req, res));

reservationRouter
    .route("/getForUser")
    .post((req, res) => new ReservationController().getForUser(req, res));

reservationRouter
    .route("/update")
    .post((req, res) => new ReservationController().updateReservation(req, res));

reservationRouter
    .route("/getForEmployee")
    .post((req, res) => new ReservationController().getForEmployee(req, res));


export default reservationRouter;