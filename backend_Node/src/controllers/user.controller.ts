import * as express from "express";
import UserModel from "../models/user";
import OrderModel from "../models/order";
import AdModel from "../models/ad";
import FacilityModel from "../models/facility";
import ReservationModel from "../models/reservation";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import PasswordResetTokenModel from "../models/passwordResetToken";

export class UserController {

  async login (req: express.Request, res: express.Response) {
    try{

      let username = req.body.username;
      let password = req.body.password;
      let type = req.body.type;

      let user = await UserModel.findOne({ username: username, type: type, approved: true})

      if (!user || !user.password) {
        res.json(null);
        return;
      }

      const passwordMatches = await bcrypt.compare(password, user.password);
      res.json(passwordMatches ? user : null);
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
      user.password = await bcrypt.hash(user.password, 12);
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

      const existingUser = await UserModel.findOne({username: user.username});
      if (!existingUser) {
        res.json("ERROR");
        return;
      }

      if (user.password && user.password !== existingUser.password) {
        user.password = await bcrypt.hash(user.password, 12);
      }

      await UserModel.updateOne({username: user.username}, user);
      res.json("Success");
    } catch (err) {
      console.log(err);
      res.json("ERROR");
    }
  }

  async requestPasswordReset(req: express.Request, res: express.Response) {
    try {
      const username = req.body.username;
      const email = req.body.email;
      const type = req.body.type;

      const user = await UserModel.findOne({
        ...(username ? {username} : {email}),
        type,
        approved: true
      });

      if (!user || !user.username) {
        res.status(404).json({message: "Nepostojeci korisnik"});
        return;
      }

      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      await PasswordResetTokenModel.deleteMany({username: user.username});
      await PasswordResetTokenModel.create({
        username: user.username,
        tokenHash,
        expiresAt
      });

      res.json({token});
    } catch (err) {
      console.log(err);
      res.status(500).json({message: "Greska pri kreiranju linka"});
    }
  }

  async validatePasswordResetToken(req: express.Request, res: express.Response) {
    try {
      const tokenHash = crypto
        .createHash("sha256")
        .update(req.body.token || "")
        .digest("hex");

      const resetRequest = await PasswordResetTokenModel.findOne({
        tokenHash,
        expiresAt: {$gt: new Date()}
      });

      if (!resetRequest) {
        res.status(400).json({valid: false});
        return;
      }

      res.json({valid: true, username: resetRequest.username});
    } catch (err) {
      console.log(err);
      res.status(500).json({valid: false});
    }
  }

  async resetPassword(req: express.Request, res: express.Response) {
    try {
      const token = req.body.token || "";
      const password = req.body.password || "";
      const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*\W)[A-Za-z][A-Za-z\d\W_]{7,11}$/;

      if (!passwordRegex.test(password)) {
        res.status(400).json("Neispravan format lozinke");
        return;
      }

      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      const resetRequest = await PasswordResetTokenModel.findOne({
        tokenHash,
        expiresAt: {$gt: new Date()}
      });

      if (!resetRequest) {
        res.status(400).json("Link je nevazeci ili je istekao");
        return;
      }

      const passwordHash = await bcrypt.hash(password, 12);
      await UserModel.updateOne(
        {username: resetRequest.username},
        {$set: {password: passwordHash}}
      );
      await PasswordResetTokenModel.deleteOne({_id: resetRequest._id});

      res.json("Success");
    } catch (err) {
      console.log(err);
      res.status(500).json("ERROR");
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
