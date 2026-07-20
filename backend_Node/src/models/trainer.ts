import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Trainer = new Schema({
  name: String,
  specialization: Array, //array of sport names
  facility: Number, //pib
  price: Number,
  grade: Number,
  active: { type: Boolean, default: true }
});

export default mongoose.model("TrainerModel", Trainer, "trainers");
