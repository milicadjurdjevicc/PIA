import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Trainer = new Schema({
  name: { type: String },
  specialization: Array, //array of sport names
  facility: String, //pib
  price: { type: Number },
  grade: { type: Number },
  active: { type: Boolean, default: true }
});

export default mongoose.model("TrainerModel", Trainer, "trainers");
