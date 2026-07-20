import mongoose from "mongoose";


const Schema = mongoose.Schema;

let Product = new Schema({
  id: Number,
  name: String,
  price: Number,
  sport: String,
  picture: String,
  availability: Number,
  facility: Number //pib
});

export default mongoose.model("ProductModel", Product, "products");
