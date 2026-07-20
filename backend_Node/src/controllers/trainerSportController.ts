import * as express from "express";
import SportModel from "../models/sport";
import TrainerModel from "../models/trainer";

export class TrainerSportController{

    insertSport =  (req: express.Request, res: express.Response) => {
        let sport = req.body
        SportModel.insertOne(sport).then((ok)=>res.json("Success")).catch((err)=>{
            console.log(err)
            res.json("ERROR")
        })
    }

    getSports = (req: express.Request, res: express.Response) => {
        SportModel.find().then((ok)=>res.json(ok)).catch((err)=>{
            console.log(err)
            res.json(null)
        })

    }

    insertTrainer = (req: express.Request, res: express.Response) => {

        let trainer = req.body
        TrainerModel.insertOne(trainer).then((ok)=>res.json(ok)).catch((err)=>{
            console.log(err)
            res.json(null)
        })

    }

    updateTrainer = (req: express.Request, res: express.Response) => {

        let trainer = req.body
        TrainerModel.updateOne({name: trainer.name, facility: trainer.faciity}, trainer).then((ok)=>res.json(ok)).catch((err)=>{
            console.log(err)
            res.json(null)
        })

    }

    getTrainers = (req: express.Request, res: express.Response) => {

        TrainerModel.find().then((ok)=>res.json(ok)).catch((err)=>{
            console.log(err)
            res.json(null)
        })

    }


    getActiveTrainers = (req: express.Request, res: express.Response) => {

        TrainerModel.find({active: true}).then((ok)=>res.json(ok)).catch((err)=>{
            console.log(err)
            res.json(null)
        })

    }

    existTrainer = (req: express.Request, res: express.Response) => {

        let name = req.body.name

        TrainerModel.findOne({name: name}).then((ok)=>res.json(ok)).catch((err)=>{
            console.log(err)
            res.json(null)
        })

    }
}