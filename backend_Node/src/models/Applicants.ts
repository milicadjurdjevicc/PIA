import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Applicant = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "UserModel" },
  confirmed: { type: Boolean, default: false }
});

export default mongoose.model("ApplicantModel", Applicant, "applicants");
