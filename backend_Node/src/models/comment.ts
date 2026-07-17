import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Comment = new Schema({
  username: { type: String },
  text: { type: String }
});

export default mongoose.model("CommentModel", Comment, "comments");
