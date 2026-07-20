import mongoose from "mongoose";

const Schema = mongoose.Schema;

let User = new Schema({
  name: String,
  lastname: String,
  username: String,
  password: String,
  email: String,
  type: String, //athlete/ employee/ admin
  phone: String, 
  image: String, 
  approved:{ type: Boolean,  default: false }, //da li je admin odobrio registraciju
  favorite_sports: Array
});

export default mongoose.model("UserModel", User, "users");
