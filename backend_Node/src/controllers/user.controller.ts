import * as express from "express";
import UserModel from "../models/user";
import OrderModel from "../models/order";
import AdModel from "../models/ad";
import FacilityModel from "../models/facility";
import ReservationModel from "../models/reservation";

export class UserController {

  async login (req: express.Request, res: express.Response) {
    try{

      let username = req.body.username;
      let password = req.body.password;
      let type = req.body.type;

      let user = await UserModel.findOne({ username: username, password: password, type: type, approved: true})
      res.json(user);
    }
    catch(err){
      console.log(err);
      res.json(null);
    }
    
  };

  async getUser (req: express.Request, res: express.Response) {
    try{
      let username = req.body.username;

        let user = await UserModel.findOne({ username: username})
        res.json(user);
    }
    catch(err){
      console.log(err);
      res.json(null);
    }
  };

  async getUserByEmail (req: express.Request, res: express.Response) {
    try{
      let email = req.body.email;
      let user = await UserModel.findOne({ email: email})
      res.json(user);
    }
    catch(err){
      console.log(err);
      res.json(null);
    }
  };

  async register (req: express.Request, res: express.Response) {
    try {
      let user = req.body;
      user.approved = false;
      await UserModel.insertOne(user);
      res.json("Success");
    } catch (err) {
      console.log(err);
      res.json("ERROR");
    }
  }

  async updateUser (req: express.Request, res: express.Response) {
    try {
      let user = req.body;
      await UserModel.updateOne({username: user.username}, user);
      res.json("Success");
    } catch (err) {
      console.log(err);
      res.json("ERROR");
    }
  }

  async getUnapprovedUsers (req: express.Request, res: express.Response) {
    try {
      let users = await UserModel.find({approved: false});
      res.json(users);
    } catch (err) {
      console.log(err);
      res.json("ERROR");
    }
  }

  async approveUser (req: express.Request, res: express.Response) {
    try {
      let username = req.body.username;
      await UserModel.updateOne({username: username}, {approved: true});
      res.json("Success");
    } catch (err) {
      console.log(err);
      res.json("ERROR");
    }
  }

  async getApprovedUsers (req: express.Request, res: express.Response) {
    try {
      let users = await UserModel.find({approved: true});
      res.json(users);
    } catch (err) {
      console.log(err);
      res.json("ERROR");
    }
  }

  async deleteUser (req: express.Request, res: express.Response) {
    try {
      let username = req.body.username;

      await UserModel.deleteOne({username: username})

      //izbrisati sve porudzbine koje nisu preuzete
      await OrderModel.deleteMany({user: username, status: { $ne: "isporuceno" } })

      //izbrisati sve aktivne oglase ciji je vlasnik ovaj korisnik
      await AdModel.deleteMany({owner: username, active: true})

      //azurirati sve aktivne oglase na koje je prijavljen ovaj korisnik
      await AdModel.updateMany({ "applicants.username": username, active: true }, 
        {$pull: {applicants: { username: username }}})

        //izbrisati sve komentare i svidjanja ovog korisnika??
      await FacilityModel.updateMany({"comments.username": username}, 
        {$pull: {comments: {username: username}}})

      await FacilityModel.updateMany({"likes.username": username}, 
        {$pull: {likes: {username: username}}})

      await FacilityModel.updateMany({employee1: username}, {employee1: ""})

      await FacilityModel.updateMany({employee2: username}, {employee2: ""})

      //izbrisati sve rezervacije ovog korisnika koje se nisu desile
      await ReservationModel.deleteMany({user: username, date: { $gt: new Date() }})

    }
    catch (err) {
      console.log(err);
      res.json("ERROR");
    }
  }

}
