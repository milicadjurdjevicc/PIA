import mongoose from "mongoose";
import UserModel from "../models/user";
import user from "../models/user";

const Schema = mongoose.Schema;

let Facility = new Schema({
    name: String,
    address:String,
    pib: Number,
    mb:String, //maticni broj
    employee1:String, //username
    employee2:String, //username
    city: String,
    location:String,
    working_hours:Array,
    allowed_penalties:Number,
    approved: {type: Boolean, default: false}
});

export default mongoose.model("FacilitytModel", Facility, "facilities");
