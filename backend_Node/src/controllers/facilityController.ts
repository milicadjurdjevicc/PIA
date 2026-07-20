import * as express from "express";
import FacilitytModel from "../models/facility";
import ResourcetModel from "../models/resource";

export class facilityController{

    //getAll vraca samo odobrene
    getAll = (req: express.Request, res: express.Response) => {
        FacilitytModel.find({approved: true}).then(
            (ok) => res.json(ok)
        ).catch((err)=>{
            console.log(err)
            res.json(null)
        })
    }

    getUnapproved = (req: express.Request, res: express.Response) => {
        FacilitytModel.find({approved: false}).then(
            (ok) => res.json(ok)
        ).catch((err)=>{
            console.log(err)
            res.json(null)
        })
    }

    update = (req: express.Request, res: express.Response) => {
        let facility = req.body
        FacilitytModel.updateOne({pib: facility.pib}, facility).then(
            (ok) => {
                res.json("Success")
            }
        ).catch((err)=>{
            console.log(err)
            res.json("Failure")
        })
    }

    //provera da li postoji
    existing = (req: express.Request, res: express.Response) => {
        let pib = req.body.pib
        FacilitytModel.findOne({pib: pib}).then((ok)=>{
            res.json(ok)
        }).catch((err)=>{
            console.log(err)
            res.json(null)
        })
    }

    insert = (req: express.Request, res: express.Response) => {
        let facility = req.body.facility
        facility.employee1 = req.body.user.username

        //TODO mora da se napravi i jedan teren koji je obavezan 

        let resource = {
            open: true,
            type: "court",
            hour_price: 1000,
            description: "otvoreni teren sa kapacitetom za 4 osobe",
            capacity: 4,
            id: 1,
            name: "court_1",
            facility: facility.pib
        }

        console.log(facility)
        FacilitytModel.insertOne(facility).then((ok)=>res.json("Success")).catch((err)=>{
            console.log(err)
            res.json("ERROR")
        })

        ResourcetModel.insertOne(resource).then((ok)=>{}).catch((err)=>{
            console.log(err);
        })
    }

    getByMB =  (req: express.Request, res: express.Response) =>{

        FacilitytModel.findOne({mb: req.body.mb}).then((ok)=>{
            res.json(ok)
        }).catch((err)=>{
            console.log(err)
            res.json(null)
        })

    }


}