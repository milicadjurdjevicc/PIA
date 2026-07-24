import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Item = new Schema({
  name: String,
  picture: String,
  sport: Array,
  count: Number,
  price: Number
});

export default mongoose.model("ItemModel", Item, "items");
