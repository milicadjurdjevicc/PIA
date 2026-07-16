import mongoose from "mongoose";

const Schema = mongoose.Schema;

let User = new Schema({
  name: {
    type: String,
  },
  lastname: {
    type: String,
  },
  username: {
    type: String,
  },
  password: {
    type: String,
  },
  email: {
    type: String,
  },
  type: {
    type: String, //member/admin/manager
  },
  contact:{
    type: String, 
  }, 
  picture:{
    type: String, //ovde mozda nece ostati string
  },
  status:{
    type: String, //pending/approved
  },
  penalties:{
    type: [], //lista koja ima ime/id prostora i broj penala za svaki (ako ga nema u listi znaci da je 0)
  },
  reservations:{
    type: [], 
    /*
    
    prostor
    soba
    termin_od
    termin_do
    status -> potvrdjen/odjavljen/nista jos
    
    */
  },
  firm:{
    type:String,
  },
});

export default mongoose.model("UserModel", User, "users");
