import * as express from "express";
import UserModel from "../models/user";

export class UserController {
  login = (req: express.Request, res: express.Response) => {
    let username = req.body.username;
    let password = req.body.password;
    let type = req.body.type;

    console.log("username", username, "password", password, "type", type);

    UserModel.findOne({ username: username, password: password, type: type})
      .then((user) => {
        console.log("user", user);
        res.json(user);
      })
      .catch((err) => console.log(err));
  };

  getUser = (req: express.Request, res: express.Response) => {
    let username = req.body.username;

    console.log(username);

    UserModel.findOne({ username: username})
      .then((user) => {
        console.log("user", user);
        res.json(user);
      })
      .catch((err) => console.log(err));
  };

  getUserByEmail = (req: express.Request, res: express.Response) => {
    let email = req.body.email;

    UserModel.findOne({ email: email})
      .then((user) => {
        res.json(user);
      })
      .catch((err) => console.log(err));
  };

  register = (req: express.Request, res: express.Response) => {

    let user = req.body;
    user.approved = false;

    UserModel.insertOne(user).then((ok)=>res.json("Success")).catch((err)=>{
      console.log(err)
      res.json("ERROR")
    })


  }

  updateUser = (req: express.Request, res: express.Response) => {
    let user = req.body;
    UserModel.updateOne({username: user.username}, user).then((ok)=>res.json("Success")).catch((err)=>{console.log(err); res.json("ERROR")})

  }

  getUnapprovedUsers = (req: express.Request, res: express.Response) => {
    UserModel.find({approved: false}).then((users)=>res.json(users)).catch((err)=>{console.log(err); res.json("ERROR")})  
  }

  approveUser = (req: express.Request, res: express.Response) => {
    let username = req.body.username;
    UserModel.updateOne({username: username}, {approved: true}).then((ok)=>res.json("Success")).catch((err)=>{console.log(err); res.json("ERROR")})
  }

  getApprovedUsers = (req: express.Request, res: express.Response) => {
    UserModel.find({approved: true}).then((users)=>res.json(users)).catch((err)=>{console.log(err); res.json("ERROR")}) 
  }

  deleteUser = (req: express.Request, res: express.Response) => {
    let username = req.body.username
    UserModel.deleteOne({username: username}).then((ok) => res.json(ok)).catch((err)=>{
      console.log(err)
      res.json(err)
    })

    //TODO dodatno lancano izbrisati sve u bazi sto nema smisla da postoji bez izbrisanog korisnika
  }

}
