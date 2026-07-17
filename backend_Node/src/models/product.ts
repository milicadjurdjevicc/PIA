import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Product = new Schema({
  id: { type: Number },
  name: { type: String },
  price: { type: Number },
  sport: { type: Schema.Types.ObjectId, ref: "SportModel" },
  picture: { type: String },
  availability: { type: Number },
  facility: { type: Schema.Types.ObjectId, ref: "FacilityModel" }
});

export default mongoose.model("ProductModel", Product, "products");
