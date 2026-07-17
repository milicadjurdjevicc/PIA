import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Resource = new Schema({
  open: { type: Boolean, default: true },
  type: { type: String },
  hour_price: { type: Number },
  description: { type: String },
  capacity: { type: Number },
  name: { type: String },
  id: { type: Number }
});

export default mongoose.model("ResourceModel", Resource, "resources");
