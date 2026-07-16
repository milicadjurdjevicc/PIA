import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Room= new Schema({
    name:{
        type: String, //mora biti jedinstven na nivou firme
    },
    type:{
        type: String, //kancelarija, sala, radni sto
    },
    desk_num:{
        type:Number, //ali samo ako je kancelarija
    }, 
    equipment:{
        type: String, //samo ako je konferencijska sala
    },
    
});

export default mongoose.model("RoomModel", Room, "rooms");
