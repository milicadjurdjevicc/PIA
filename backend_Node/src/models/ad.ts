import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Ad = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: "UserModel" },
  sport: { type: Schema.Types.ObjectId, ref: "SportModel" },
  city: { type: String },
  date: { type: Date, default: Date.now },
  remaining_number: { type: Number },
  applicants: [{ type: Schema.Types.ObjectId, ref: "ApplicantModel" }],
  active: { type: Boolean, default: true }
});

export default mongoose.model("AdModel", Ad, "ads");
