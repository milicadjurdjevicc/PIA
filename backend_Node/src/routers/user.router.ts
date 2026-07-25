import express from "express";
import { UserController } from "../controllers/user.controller";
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
  .post((req, res) => new UserController().updateUser(req, res));

userRouter
  .route("/requestPasswordReset")
  .post((req, res) => new UserController().requestPasswordReset(req, res));

userRouter
  .route("/validatePasswordResetToken")
  .post((req, res) => new UserController().validatePasswordResetToken(req, res));

userRouter
  .route("/resetPassword")
  .post((req, res) => new UserController().resetPassword(req, res));

userRouter
  .route("/getUnapprovedUsers")
  .get((req, res) => new UserController().getUnapprovedUsers(req, res));

userRouter
  .route("/approveUser")
  .post((req, res) => new UserController().approveUser(req, res));

userRouter
  .route("/getApprovedUsers")
  .get((req, res) => new UserController().getApprovedUsers(req, res));

userRouter
  .route("/deleteUser")
  .post((req, res) => new UserController().deleteUser(req, res))



export default userRouter;
