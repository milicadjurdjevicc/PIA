import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Reservation = new Schema({
  user: String, //username
  facility: String, //pib
  date: { type: Date },
  duration: { type: Number },
  sport: { type: String },
  status: { type: String },
  court: { type: Number },
  type: { type: String },
  trainer: String //trainerID
});

export default mongoose.model("ReservationModel", Reservation, "reservations");
