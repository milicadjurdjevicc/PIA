import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Promotion = new Schema({
  name: { type: String },
  facility: String, //pib
  valid_from: { type: Date },
  valid_to: { type: Date },
  discount_type: { type: String },
  discount: { type: Number },
  sport: String
});

export default mongoose.model("PromotionModel", Promotion, "promotions");
