import * as express from "express";
import ProductModel from "../models/product";
import PromotionModel from "../models/promotion";
import OrderModel from "../models/order";

export class catalogController{

    async getProducts(req: express.Request, res: express.Response){

        try{
            let products = await ProductModel.find()
            res.json(products)
        } catch (error) {
            console.log(error)
            res.status(500).json("GRESKA")
        }

    }

    async getOrders(req: express.Request, res: express.Response){

        try{
            let orders = await OrderModel.find()
            res.json(orders)
        } catch (error) {
            console.log(error)
            res.status(500).json("GRESKA")
        }

    }

    async getPromotions(req: express.Request, res: express.Response){

        try{
            await ProductModel.deleteMany({valid_to: {$lt: new Date()}})
            let promotions = await PromotionModel.find()
            console.log(promotions)
            res.json(promotions)
        }
        catch (error) {
            console.log(error)
            res.status(500).json("GRESKA")
        }

    }

    async insertProduct(req: express.Request, res: express.Response){

        try{
            await ProductModel.insertOne(req.body)
            res.json("USPESNO")
        }
        catch (error) {
            console.log(error)
            res.status(500).json("GRESKA")
        }

    }

    async insertPromotion(req: express.Request, res: express.Response){

        try{
            await PromotionModel.insertOne(req.body)
            res.json("USPESNO")
        }
        catch (error) {
            console.log(error)
            res.status(500).json("GRESKA")
        }

    }

    async insertOrder(req: express.Request, res: express.Response){

        try{

            await OrderModel.insertOne(req.body)
            res.json("USPESNO")

        }
        catch (error) {
            console.log(error)
            res.status(500).json("GRESKA")
        }

    }

    async updateOrder(req: express.Request, res: express.Response){

        try{
            await OrderModel.updateOne({ _id: req.body._id }, { $set: req.body })
            res.json("USPESNO")
        }
        catch (error) {
            console.log(error)
            res.status(500).json("GRESKA")
        }

    }

    async updateProduct(req: express.Request, res: express.Response){

        try{
            await ProductModel.updateOne({ _id: req.body._id }, { $set: req.body })
            res.json("USPESNO")
        }
        catch (error) {
            console.log(error)
            res.status(500).json("GRESKA")
        }

    }

    async updatePromotion(req: express.Request, res: express.Response){

        try{
            await PromotionModel.updateOne({ _id: req.body._id }, { $set: req.body })
            res.json("USPESNO")
        }
        catch (error) {
            console.log(error)
            res.status(500).json("GRESKA")
        }

    }   

}