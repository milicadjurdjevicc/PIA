import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Reservation = new Schema({
  user: String, //username
  facility: { type: Schema.Types.Mixed }, // full facility object
  date: Date,
  duration: Number,
  sport: String,
  status: String,
  court: String, //name
  type: String,
  trainer: String //trainerName
});

export default mongoose.model("ReservationModel", Reservation, "reservations");
