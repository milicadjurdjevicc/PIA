import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Reservation = new Schema({
  user: String, //username
  facility: Number, //pib
  date: Date,
  duration: Number,
  sport: String,
  status: String,
  court: Number, //id
  type: String,
  trainer: String //trainerName
});

export default mongoose.model("ReservationModel", Reservation, "reservations");
