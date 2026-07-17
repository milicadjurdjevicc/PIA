import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Reservation = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "UserModel" },
  facility: { type: Schema.Types.ObjectId, ref: "FacilityModel" },
  date: { type: Date },
  duration: { type: Number },
  sport: { type: String },
  status: { type: String },
  court: { type: Number },
  type: { type: String },
  trainer: { type: Schema.Types.ObjectId, ref: "TrainerModel" }
});

export default mongoose.model("ReservationModel", Reservation, "reservations");
