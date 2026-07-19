import mongoose from "mongoose";


const Schema = mongoose.Schema;

let Product = new Schema({
  id: { type: Number },
  name: { type: String },
  price: { type: Number },
  sport: String,
  picture: { type: String },
  availability: { type: Number },
  facility:String //pib
});

export default mongoose.model("ProductModel", Product, "products");
