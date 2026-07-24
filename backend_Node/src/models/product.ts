import mongoose from "mongoose";


const Schema = mongoose.Schema;

let Product = new Schema({
  name: String,
  price: Number,
  sport: Array,
  picture: String,
  availability: Number,
  facility: Number,
  facility_name: String
});

export default mongoose.model("ProductModel", Product, "products");
