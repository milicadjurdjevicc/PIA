import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Resource = new Schema({
  open: { type: Boolean, default: true },
  type: String,
  description: String,
  capacity: Number,
  name: String,
  id: Number,
  facility: Number, //pib
  gallery: Array,
  sports: Array
});

export default mongoose.model("ResourceModel", Resource, "resources");
