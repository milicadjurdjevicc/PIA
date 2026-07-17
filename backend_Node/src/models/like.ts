import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Like = new Schema({
  username: { type: String },
  positive: { type: Boolean, default: true }
});

export default mongoose.model("LikeModel", Like, "likes");
