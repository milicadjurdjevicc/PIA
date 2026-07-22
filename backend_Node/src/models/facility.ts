import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Facility = new Schema({
    name: String,
    address:String,
    pib: Number,
    mb:String, //maticni broj
    employee1:String, //username
    employee2:String, //username
    city: String,
    location:Array,
    working_hours:Array,
    allowed_penalties:Number,
    approved: {type: Boolean, default: false},
    sports: Array,
    price: Number,
    likes:Array,
    comments: Array,
    resources: Array,
    gallery: Array
});

export default mongoose.model("FacilitytModel", Facility, "facilities");
