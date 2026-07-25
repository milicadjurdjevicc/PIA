import * as express from "express";
import FacilitytModel from "../models/facility";
import ResourcetModel from "../models/resource";

export class facilityController{

    //getAll vraca samo odobrene
    async getAll (req: express.Request, res: express.Response){
        try{
            let facilities = await FacilitytModel.find({approved: true})
            res.json(facilities)
        }
        catch (error) {
            console.log(error)
            res.json(null)
        }
    }

   async  getUnapproved (req: express.Request, res: express.Response) {
        try{
            let facilities = await FacilitytModel.find({approved: false})
            res.json(facilities)
        }
        catch(err){
            console.log(err)
            res.json(null)
        }
    }

    async update (req: express.Request, res: express.Response) {
        try{
            let facility = req.body
            await FacilitytModel.updateOne({pib: facility.pib}, facility)
            res.json("Success")
        }
        catch(err){
            console.log(err)
            res.json("Failure")
        }
    }

    //provera da li postoji
    async existing (req: express.Request, res: express.Response) {
        try{
            let pib = req.body.pib
            let facility = await FacilitytModel.findOne({pib: pib})
            res.json(facility)
        }
        catch(err){
            console.log(err)
            res.json(null)
        }
    }

    async insert (req: express.Request, res: express.Response) {
        try{
            let facility = req.body.facility
            facility.employee1 = req.body.user.username
            facility.sports = []
            let msg = "OK"

            if (facility.pib >= 10**9 || facility.pib < 10**8){
                msg = "PIB mora biti devetocifreni broj koji ne pocinje sa 0"
                res.json(msg)
            }

            if (facility.working_hours[0] < 0 || facility.working_hours[0] > 24 ||
                facility.working_hours[1] < 0 || facility.working_hours[1] > 24 || 
                facility.working_hours[1] < facility.working_hours[0] ){
                res.json( "Neispravno radno vreme")
                return
            }

            if (facility.price <= 0){
                res.json("Cena mora biti pozitivna")
                return
            }

            if (facility.allowed_penalties <= 0){
                res.json("Dozvoljen broj nepojavljivanja mora biti veci od 0")
                return
            }

            let mb_regex = /^\d{8}$/;
            if (!mb_regex.test(facility.mb)){
                res.json("Maticni broj objekta se mora sastojati iz 8 cifara")
                return
            }


            let f = await FacilitytModel.findOne({pib:facility.pib})
            if (f){
                res.json("Objekat sa ovim Maticnim brojem vec postoji")
                return
            }

            f = await FacilitytModel.findOne({mb:facility.mb})
            if (f){
                res.json("Objekat sa ovim Maticnim brojem vec postoji")
                return
            }

            facility.likes = []
            facility.comments = []

            //TODO mora da se napravi i jedan teren koji je obavezan 

            let resource = {
                open: true,
                type: "court",
                hour_price: 1000,
                description: "otvoreni teren sa kapacitetom za 4 osobe",
                capacity: 4,
                id: 1,
                name: "teren_1",
                facility: facility.pib,
                sports: ["kosarka", "fudbal", "odbojka"],
                gallery: []
            }
            
            facility.resources.push(resource)
            facility.sports = resource.sports
            facility.gallery = resource.gallery

            
            await ResourcetModel.insertOne(resource)
            await FacilitytModel.insertOne(facility)


        } catch (err) {
            console.log(err);
            res.status(500).json(null);
        }
    }

    async getByMB (req: express.Request, res: express.Response){

        try{
            let facility = await FacilitytModel.findOne({mb: req.body.mb})
            res.json(facility)
        }
        catch(err){
            console.log(err)
            res.json(null)
        }

    }

    async getForEmployee (req: express.Request, res: express.Response){

        try{
            let username = req.body.username
            let facilities = await FacilitytModel.find({$or: [{ employee1: username },{ employee2: username }]})
            res.json(facilities)
        }
        catch(err){
            console.log(err)
            res.json(null)
        }
        
    }

    async getResources (req: express.Request, res: express.Response){
        try{
            let pib = req.body.pib

            let resources = await ResourcetModel.find({facility: pib})
            res.json(resources)
        }
        catch (err) {
            console.log(err);
            res.status(500).json(null);
        }
    }

    async insertResource(req: express.Request, res: express.Response){
        try{

            //prvo proveri da li postoji za objekat isto ime resursa

            let r = await ResourcetModel.findOne({pib: req.body.pib, name: req.body.name})
            if (r){
                res.json("Vec postoji element sa ovim imenom u ovom objektu")
                return
            }

            let m = await ResourcetModel.insertOne(req.body)

            //dodavanje slika u galeriju objekta

            //dodavanje sportova resursa u sports objekta
            let f = await FacilitytModel.findOne({pib: req.body.facility})
            
            for (let s of req.body.sports){
                if (!f!.sports){
                    s.sports = []
                }
                if (!f!.sports.includes(s)){
                    f!.sports.push(s)
                }
            }
            for (let g of req.body.gallery){
                if (!f!.gallery){
                    f!.gallery = []
                }
                if (!f!.gallery.includes(g)){
                    f!.gallery.push(g)
                }
            }
            await f!.save()
            
            let msg = await FacilitytModel.updateOne({pib: req.body.pib}, {$push: {resources: req.body}})
            if (msg){
                res.json("OK")
            }
            else{
                res.json("Greska")
            }


        }catch (err) {
            console.log(err);
            res.status(500).json("GRESKA");
        }
    }


}