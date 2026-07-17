import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Item = new Schema({
  product_id: { type: Number },
  count: { type: Number },
  price: { type: Number }
});

export default mongoose.model("ItemModel", Item, "items");
