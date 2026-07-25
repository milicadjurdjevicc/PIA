import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Order = new Schema({
  user: String, //username
  status: String,
  items: Array, //array of items
  facility: Number, //pib
  facility_name: String,
  date: Date
});

export default mongoose.model("OrderModel", Order, "orders");
