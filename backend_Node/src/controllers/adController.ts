import * as express from "express";
import AdModel from "../models/ad";

export class AdController{

    async getAll(req: express.Request, res: express.Response){
        try{
            let ads = await AdModel.find({active: true})
            //azuriraj oglase tako da se zatvore oni kojima je prosao datum
            for (let ad of ads){
                if (ad.date < new Date()){
                    ad.active = false
                    await AdModel.updateOne({ _id: ad._id }, { $set: ad })
                }
            }
            res.json(ads)
        }
        catch(error){
            console.log(error)
            res.status(500).json("GRESKA")
        }
    }

    async insert(req: express.Request, res: express.Response){
        try{
            await AdModel.collection.insertOne(req.body)
            res.json("USPESNO")
        }
        catch(error){
            console.log(error)
            res.status(500).json("GRESKA")
        }
    }

    async update(req: express.Request, res: express.Response){
        try{
            await AdModel.updateOne({ _id: req.body._id }, { $set: req.body })
            res.json("USPESNO")
        }
        catch(error){
            console.log(error)
            res.status(500).json("GRESKA")
        }
    }

}