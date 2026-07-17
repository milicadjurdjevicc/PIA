import mongoose from "mongoose";
import user from "./user";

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
        type: user
    },
    employee2:{
        type: user
    },
    city:{
        type: String
    },
    location:{
        type:String
    },
    working_hours:{
        type: Array<Number>
    },
    allowed_penalties:{
        type:Number
    },
    




});

export default mongoose.model("FacilitytModel", Facility, "facilities");
