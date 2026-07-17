import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Promotion = new Schema({
  name: { type: String },
  facility: { type: Schema.Types.ObjectId, ref: "FacilityModel" },
  valid_from: { type: Date },
  valid_to: { type: Date },
  discount_type: { type: String },
  discount: { type: Number },
  sport: { type: Schema.Types.ObjectId, ref: "SportModel" }
});

export default mongoose.model("PromotionModel", Promotion, "promotions");
