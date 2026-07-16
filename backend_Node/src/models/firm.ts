import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Firm= new Schema({
    name:{
        type: String,
    },
    address:{
        type: String, 
    },
    TIN:{
        type: String, //unique 9cifreni
    },
    reg_num:{
        type:String, //mora biti 8cifreni
    }, 
    managers:{
        type: [], //username:String
        //mora biti ograniceno na 2
    },
    
});

export default mongoose.model("FirmModel", Firm, "firms");
