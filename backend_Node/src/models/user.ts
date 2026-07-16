import mongoose from "mongoose";

const Schema = mongoose.Schema;

let User = new Schema({
  name: {
    type: String,
  },
  lastname: {
    type: String,
  },
  username: {
    type: String,
  },
  password: {
    type: String,
  },
  email: {
    type: String,
  },
  type: {
    type: String, //athlete/ employee/ admin
  },
  phone:{
    type: String, 
  }, 
  image:{
    type: String, //ovde mozda nece ostati string
  },
  approved:{
    type: Boolean, //da li je admin odobrio registraciju
  },
  sport_object:{
    
  },
  favorite_sports:{
    type: [String],
  }
});

export default mongoose.model("UserModel", User, "users");
