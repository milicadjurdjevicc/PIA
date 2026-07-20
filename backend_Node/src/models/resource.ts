import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Resource = new Schema({
  open: { type: Boolean, default: true },
  type: String,
  hour_price: Number,
  description: String,
  capacity: Number,
  name: String,
  id: Number,
  facility: Number //pib
});

export default mongoose.model("ResourceModel", Resource, "resources");
