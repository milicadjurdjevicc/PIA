import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Trainer = new Schema({
  name: String,
  specialization: String, //array of sport names
  facility_pib: Number, //pib
  facility_name: String,
  facility_city: String,
  price: Number,
  grade: Number,
  active: { type: Boolean, default: true },
  court: { type: Schema.Types.Mixed }
});

export default mongoose.model("TrainerModel", Trainer, "trainers");
