import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import userRouter from "./routers/user.router";
import facilityRouter from "./routers/facilityrouter";
import stRouter from "./routers/sportTrainerRouter"
import reservationRouter from "./routers/reservationRouter";
import adRouter from "./routers/adRouter";
import catalogRouter from "./routers/catalogRouter";

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ 
    extended: true, 
    limit: '10mb' 
}));

mongoose.connect("mongodb://127.0.0.1:27017/projekat");
const connection = mongoose.connection;
connection.once("open", () => {
  console.log("db connection ok");
});

const router = express.Router();

app.use("/users", userRouter);
app.use("/facilities", facilityRouter)
app.use("/st", stRouter)
app.use("/reservation", reservationRouter)
app.use("/ads", adRouter)
app.use("/catalog", catalogRouter)
app.use("/", router);

app.listen(4000, () => console.log(`Express server running on port 4000`));
