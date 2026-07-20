import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Comment = new Schema({
  user: String, //username
  text: String
});

export default mongoose.model("CommentModel", Comment, "comments");
