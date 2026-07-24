import express from "express";
import { catalogController } from "../controllers/catalogController";

const catalogRouter = express.Router();

catalogRouter
    .route("/getProducts")
    .get((req, res) => new catalogController().getProducts(req, res))

catalogRouter
    .route("/getPromotions")
    .get((req, res) => new catalogController().getPromotions(req, res))

catalogRouter
    .route("/insertProduct")
    .post((req, res) => new catalogController().insertProduct(req, res))

catalogRouter
    .route("/insertPromotion")
    .post((req, res) => new catalogController().insertPromotion(req, res))

catalogRouter
    .route("/insertOrder")
    .post((req, res) => new catalogController().insertOrder(req, res))

catalogRouter
    .route("/updateOrder")
    .post((req, res) => new catalogController().updateOrder(req, res))

catalogRouter
    .route("/updateProduct")
    .post((req, res) => new catalogController().updateProduct(req, res))

catalogRouter
    .route("/updatePromotion")
    .post((req, res) => new catalogController().updatePromotion(req, res))

catalogRouter
    .route("/getOrders")
    .get((req, res) => new catalogController().getOrders(req, res))

export default catalogRouter;