import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Trainer = new Schema({
  name: { type: String },
  specialization: [{ type: Schema.Types.ObjectId, ref: "SportModel" }],
  facility: { type: Schema.Types.ObjectId, ref: "FacilityModel" },
  price: { type: Number },
  grade: { type: Number },
  active: { type: Boolean, default: true }
});

export default mongoose.model("TrainerModel", Trainer, "trainers");
