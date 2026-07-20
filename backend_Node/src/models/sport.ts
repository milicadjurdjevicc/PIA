import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Sport = new Schema({
  name: String
});

export default mongoose.model("SportModel", Sport, "sports");
