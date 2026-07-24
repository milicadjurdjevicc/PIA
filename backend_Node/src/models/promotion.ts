import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Promotion = new Schema({
  name: String,
  valid_from: Date,
  valid_to: Date,
  discount_type: String,
  discount: Number,
  sport: String,
  facility: Number, //pib
  facility_name: String

});

export default mongoose.model("PromotionModel", Promotion, "promotions");
