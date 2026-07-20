import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Item = new Schema({
  product_id: Number,
  count: Number,
  price: Number
});

export default mongoose.model("ItemModel", Item, "items");
