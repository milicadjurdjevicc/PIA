import mongoose from "mongoose";
import UserModel from "./user";

const Schema = mongoose.Schema;

let Applicant = new Schema({
  user: String, //username
  confirmed: { type: Boolean, default: false }
});

export default mongoose.model("ApplicantModel", Applicant, "applicants");
