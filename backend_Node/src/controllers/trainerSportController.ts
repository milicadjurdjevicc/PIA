import * as express from "express";
import SportModel from "../models/sport";
import TrainerModel from "../models/trainer";

export class TrainerSportController{

    async insertSport (req: express.Request, res: express.Response) {
        try{
            let sport = req.body
            await SportModel.insertOne(sport)
            res.json("Success")
        }
        catch(err){
            console.log(err)
            res.json("ERROR")
        }
    }

    async getSports (req: express.Request, res: express.Response) {
        try{
            let sports = await SportModel.find()
            res.json(sports)
        }
        catch(err){
            console.log(err)
            res.json(null)
        }

    }

    async insertTrainer (req: express.Request, res: express.Response) {
        try{
            let trainer = req.body
            await TrainerModel.insertOne(trainer)
            res.json("Success")
        }
        catch(err){
            console.log(err)
            res.json(null)
        }

    }

    async updateTrainer (req: express.Request, res: express.Response) {
        try{
            let trainer = req.body
            await TrainerModel.updateOne({name: trainer.name, facility: trainer.facility}, trainer)
            res.json("Success")
        }
        catch(err){
            console.log(err)
            res.json(null)
        }

    }

    async getTrainers (req: express.Request, res: express.Response) {

        try{
            let trainers = await TrainerModel.find()
            res.json(trainers)
        }
        catch(err){
            console.log(err)
            res.json(null)
        }

    }


    async getActiveTrainers (req: express.Request, res: express.Response) {

        try{
            let trainers = await TrainerModel.find({active: true})
            res.json(trainers)
        }
        catch(err){
            console.log(err)
            res.json(null)
        }


    }

    async existTrainer (req: express.Request, res: express.Response){

        try{
            let name = req.body.name
            let trainer = await TrainerModel.findOne({name: name})
            res.json(trainer)
        }
        catch(err) {
            console.log(err)
            res.json(null)
        }

    }
}