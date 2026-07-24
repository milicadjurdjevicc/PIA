import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Ad = new Schema({
  owner: String, //username 
  sport: String,
  city: String,
  date: {type: Date, default: Date.now},
  remaining_number: Number,
  duration: Number,
  applicants: Array,
  active: { type: Boolean, default: true }
});

export default mongoose.model("AdModel", Ad, "ads");
