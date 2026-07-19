import mongoose from "mongoose";
import UserModel from "../models/user";
import user from "../models/user";

const Schema = mongoose.Schema;

let Facility = new Schema({
    name: {
        type: String
    },
    address:{
        type: String
    },
    pib:{
        type: Number
    },
    mb:{
        type: String
    },
    employee1:{
        type: String //username
    },
    employee2:{
        type: String //username
    },
    city:{
        type: String
    },
    location:{
        type:String
    },
    working_hours:{
        type: Array
    },
    allowed_penalties:{
        type:Number
    },
    




});

export default mongoose.model("FacilitytModel", Facility, "facilities");
