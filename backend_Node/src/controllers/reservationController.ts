import * as express from "express";
import ReservationModel from "../models/reservation";

export class ReservationController{

	async getByFacilityAndCourt (req: express.Request, res: express.Response) {
		try{
			const facility = req.body.facility;
			console.log(facility)
			const court = req.body.court;
			console.log(court)

			let reservations = await ReservationModel.find({ "facility.pib": facility, court: court })
			console.log(reservations)
			res.json(reservations)

		}
		catch(err){
			console.log(err);
			res.json([]);
		}
	}

	async reserve (req: express.Request, res: express.Response){
		try {
			let reservation = req.body;
			let start = new Date(reservation.date);

			let duration = reservation.duration;
			let end = new Date(start);
			end.setHours(end.getHours() + duration);

			let existingReservations = await ReservationModel.find({
				"facility.pib": reservation.facility?.pib,
				court: reservation.court,
			});

			let conflict = existingReservations.some((existing) => {
				let existingStart = new Date(existing.date!.getTime());
				let existingDuration = Math.max(1, Number(existing.duration) || 0);
				let existingEnd = new Date(existingStart);
				existingEnd.setHours(existingEnd.getHours() + existingDuration);

				return start < existingEnd && end > existingStart;
			});

			if (conflict) {
				res.json("Termin je zauzet");
				return;
			}

			start.setMinutes(0, 0, 0);
			duration = Math.floor(duration);


			await ReservationModel.insertOne({
				...reservation,
				date: start,
				duration: duration,
				status: "cekanje",
			});

			res.json("OK");
		} catch (err) {
			console.log(err);
			res.json("GRESKA");
		}
	}

	async getForUser(req: express.Request, res: express.Response) {
        try {
            const username = req.body.username;
            const reservations = await ReservationModel.find({ user: username });

			res.json(reservations);
        } catch (err) {
            console.log(err);
            res.status(500).json([]);
        }
    }

    async updateReservation(req: express.Request, res: express.Response) {
        try {
			const reservation = req.body;
			const start = new Date(reservation.date);

			if (isNaN(start.getTime())) {
				res.status(400).json("Neispravan termin");
				return;
			}

			const duration = Math.max(1, Number(reservation.duration) || 0);
			const end = new Date(start);
			end.setHours(end.getHours() + duration);

			const conflictingReservations = await ReservationModel.find({
				"facility.pib": reservation.facility?.pib,
				court: reservation.court,
				_id: { $ne: reservation._id },
			});

			const conflict = conflictingReservations.some((existing) => {
				const existingStart = new Date(existing.date!.getTime());
				const existingDuration = Math.max(1, Number(existing.duration) || 0);
				const existingEnd = new Date(existingStart);
				existingEnd.setHours(existingEnd.getHours() + existingDuration);

				return start < existingEnd && end > existingStart;
			});

			if (conflict) {
				res.status(409).json("Termin je zauzet");
				return;
			}

			await ReservationModel.updateOne({ _id: reservation._id }, { $set: { ...reservation, date: start, duration } });
            res.json("OK");
        }
        catch (err) {
            console.log(err);
            res.status(500).json("GRESKA");
        }
    }

    async getForEmployee(req: express.Request, res: express.Response) {
        try {
            let r = await ReservationModel.find({ $or: [{ "facility.employee1": req.body.username }, { "facility.employee2": req.body.username }] });
            res.json(r);
        } catch (err) {
            console.log(err);
            res.status(500).json([]);
        }
    }

}