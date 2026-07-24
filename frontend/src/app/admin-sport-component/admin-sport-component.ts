import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router } from '@angular/router';
import { Trainer } from '../models/trainer';
import { Sport } from '../models/sport';
import { SportTrainerService } from '../services/sport-trainer-service';
import { FormsModule } from '@angular/forms';
import { FacilityService } from '../services/facility-service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-admin-sport-component',
  imports: [FormsModule],
  templateUrl: './admin-sport-component.html',
  styleUrl: './admin-sport-component.css',
})
export class AdminSportComponent implements OnInit{

  user:User  | null= null
  trainers: Trainer[] = []
  sports: string[] = []
  new_trainer: Trainer = new Trainer()
  new_trainer_facility_pib = 0
  new_trainer_court = ""
  new_sport = ""
  sport_msg = ""
  trainer_msg = ""
  selected_trainer: Trainer | null = null


  stService = inject(SportTrainerService)
  facilityService = inject(FacilityService)
  router = inject(Router)

  async ngOnInit(){
    this.sports = []
    this.trainers = []
    this.user = JSON.parse(localStorage.getItem("user") || "null");
    if (!this.user || this.user.type !== "admin") {
      this.router.navigate(["/"]);
    }

    let sports: Sport[] = []
    sports = await firstValueFrom(this.stService.getSports())
    for (let s of sports){
      this.sports.push(s.name)
    }

    this.trainers = await firstValueFrom(this.stService.getAllTrainers())
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  async add_sport(){
    if (this.sports.includes(this.new_sport)){
      this.sport_msg = "Ovaj sport vec postoji"
      return
    }
    let sport = new Sport()
    sport.name = this.new_sport
    let ok = await firstValueFrom(this.stService.insertSport(sport))
    if (ok === "ERROR"){
      this.sport_msg = "Greska pri ubacivanju sporta"
    }
    else{
      this.ngOnInit()
    }
  }

  async insert_trainer(){
    this.new_trainer.active = true
    this.trainer_msg = ""

    if (this.new_trainer.name == "" || this.new_trainer_facility_pib == 0 || this.new_trainer.grade== 0 || this.new_trainer.price == 0 || this.new_trainer_court == ""){
      this.trainer_msg = "Sva polja su obavezna"
      return
    }

    let courts = await firstValueFrom(this.facilityService.getResources(this.new_trainer_facility_pib))
    courts = courts.filter(c=>c.name === this.new_trainer_court)
    if (courts.length === 0){
      this.trainer_msg = "Nepostojeca sala u objektu"
      return
    }
    let court = courts[0]
    console.log(court.sports)
    console.log(this.new_trainer.specialization)

    if (!court.sports.includes(this.new_trainer.specialization)){
      this.trainer_msg = "Sala ne podrzava izabrani sport"
      return
    }

    this.new_trainer.court = court


    if (this.new_trainer.grade <= 0 || this.new_trainer.grade > 5){
      this.trainer_msg = "Ocena trenera mora biti izmedju 1 i 5"
    }
    if (this.new_trainer.price <= 0){
      this.trainer_msg = "Cena mora biti pozitivna"
    }

    //ime trenera mora biti jedinstveno
    let existing_trainer = await firstValueFrom(this.stService.existTrainer(this.new_trainer.name))
    // console.log(existing_trainer)
    if (existing_trainer != null){
      this.trainer_msg = "Ime trenera mora biti jedinstveno"
      return 
    }

    // provera da se dodaje u postojeci objekat
    let facility = await firstValueFrom(this.facilityService.find(this.new_trainer_facility_pib))
    if(facility){
      this.new_trainer.facility_pib = facility.pib
      this.new_trainer.facility_name = facility.name
      this.new_trainer.facility_city = facility.city
    }
    else{
      this.trainer_msg = "Nepostojeci objekat"
      return
    }

    let ok = await firstValueFrom(this.stService.insertTrainer(this.new_trainer))
    if (ok === "ERROR"){
      this.trainer_msg = "greska pri cuvanju trenera"
    }
    else{
      this.ngOnInit()
    }
  }

  async edit_trainer(trainer:Trainer){
    let ok = await firstValueFrom(this.stService.editTrainer(trainer))
    if (ok === "ERROR"){
      this.trainer_msg = "Neuspesna izmena"
    }
    else{
      this.ngOnInit()
      this.selected_trainer = null
    }
  }

  async toggle_active(trainer: Trainer){
    trainer.active = ! trainer.active
    let ok = await firstValueFrom(this.stService.editTrainer(trainer))
    if (ok === "ERROR"){
      this.trainer_msg = "Neuspesna izmena"
    }
    else{
      this.ngOnInit()
    }
    
  }

  select_trainer(trainer: Trainer){
    this.selected_trainer = trainer
    // this.ngOnInit()
  }

}
