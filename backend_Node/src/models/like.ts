import mongoose from "mongoose";
import UserModel from "../models/user";

const Schema = mongoose.Schema;

let Like = new Schema({
  user:  String, //username
  positive: { type: Boolean, default: true }
});

export default mongoose.model("LikeModel", Like, "likes");
