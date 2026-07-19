import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router, RouterLink } from '@angular/router';
import { Trainer } from '../models/trainer';
import { Sport } from '../models/sport';
import { SportTrainerService } from '../services/sport-trainer-service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-sport-component',
  imports: [FormsModule, RouterLink],
  templateUrl: './admin-sport-component.html',
  styleUrl: './admin-sport-component.css',
})
export class AdminSportComponent implements OnInit{

  user:User  | null= null
  trainers: Trainer[] = []
  sports: string[] = []
  new_trainer: Trainer = new Trainer()
  new_sport = ""
  sport_msg = ""
  trainer_msg = ""

  stService = inject(SportTrainerService)
  router = inject(Router)

  ngOnInit(): void {
    this.sports = []
    this.trainers = []
    this.user = JSON.parse(localStorage.getItem("user") || "null");
    if (!this.user || this.user.type !== "admin") {
      this.router.navigate(["/"]);
    }

    this.stService.getSports().subscribe((sports)=>{
      for (let s of sports){
        this.sports.push(s.name)
      }
    })

    this.stService.getAllTrainers().subscribe((trainers)=>{
      this.trainers = trainers
    })
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  add_sport(){
    if (this.sports.includes(this.new_sport)){
      this.sport_msg = "Ovaj sport vec postoji"
      return
    }
    else{
      let sport = new Sport()
      sport.name = this.new_sport
      this.stService.insertSport(sport).subscribe((msg)=>{
        if (msg == "ERROR"){
          this.sport_msg = "Neuspesno dodavanje"
        }
        else{
          this.ngOnInit()
        }
      })
    }
  }

    selectSport(sport: string) {

      if (this.new_trainer.specialization.includes(sport)) {
          this.new_trainer.specialization = this.new_trainer.specialization.filter(s => s !== sport);
      } else if (this.new_trainer.specialization.length < 3) {
          this.new_trainer.specialization.push(sport);
      }
      else{
        alert("Mozete izabrati maksimalno 3 sportova");
      }
  }

  insert_trainer(){
    this.new_trainer.active = true

    //TODO  izvrsi sve potrebne provere za polja
    this.stService.insertTrainer(this.new_trainer).subscribe((ok)=>{
      if (ok === "ERROR"){
        this.trainer_msg = "greska pri cuvanju trenera"
      }
      else{
        this.ngOnInit()
      }
    })
  }

  edit_trainer(trainer:Trainer){
    
  }



}
