import express from "express";
import { UserController } from "../controllers/user.controller";
import user from "../models/user";
const userRouter = express.Router();

userRouter
  .route("/login")
  .post((req, res) => new UserController().login(req, res));

userRouter
  .route("/getUser")
  .post((req, res) => new UserController().getUser(req, res));

userRouter
  .route("/register")
  .post((req, res) => new UserController().register(req, res));

userRouter
  .route("/getUserByEmail")
  .post((req, res) => new UserController().getUserByEmail(req, res));

userRouter
  .route("/updateUser")
  .put((req, res) => new UserController().updateUser(req, res));



export default userRouter;
