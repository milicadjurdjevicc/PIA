import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Workspace= new Schema({
    name:{
        type:String,
    },
    city:{
        type:String, 
    },
    address:{
        type:String,
    },
    firm:{
        type:String,
    },
    manager:{
        type:String,
    },
    pictures:{
        type:[],//ogranici na 5, i prva se racuna kao glavna
    },
    likes:{
        type: [], //user:String - da bi se pamtilo koliko puta je taj korisnik lajkovao
    },
    dislikes:{
        type: [], //user:String
    },
    comments:{
        type: [] //user:String, text:String, date:Date
    },
    price:{
        type:Number, //cena za sat
    },
    allowed_penalty:{
        type:Number,
    },
    status:{
        type:String, //odobren ili na cekanju
    },
    rooms:{
        type: []
            // name:{
            //     type: String, //mora biti jedinstven na nivou firme
            // },
            // type:{
            //     type: String, //kancelarija, sala, radni sto
            // },
            // desk_num:{
            //     type:Number, //ali samo ako je kancelarija
            // }, 
            // equipment:{
            //     type: String, //samo ako je konferencijska sala
            // },
    }
});

export default mongoose.model("Workspace", Workspace, "workspaces");
