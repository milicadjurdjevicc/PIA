import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Ad = new Schema({
  owner: String, //username 
  sport: String,
  city: String,
  date: Date,
  remaining_number: Number,
  applicants: Array,
  active: { type: Boolean, default: true }
});

export default mongoose.model("AdModel", Ad, "ads");
