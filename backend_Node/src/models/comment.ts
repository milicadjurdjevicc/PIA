import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Comment = new Schema({
  user: String, //username
  text: { type: String }
});

export default mongoose.model("CommentModel", Comment, "comments");
