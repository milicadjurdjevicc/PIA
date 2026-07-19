import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Order = new Schema({
  user: String, //username
  status: { type: String },
  items: Array //array of itemID
});

export default mongoose.model("OrderModel", Order, "orders");
