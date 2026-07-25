import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router } from '@angular/router';
import { Trainer } from '../models/trainer';
import { SportTrainerService } from '../services/sport-trainer-service';
import { firstValueFrom } from 'rxjs/internal/firstValueFrom';
import { FormsModule } from '@angular/forms';
import { AthleteCalendatComponent } from '../athlete-calendat-component/athlete-calendat-component';

@Component({
  selector: 'app-trainig-component',
  imports: [FormsModule, AthleteCalendatComponent],
  templateUrl: './trainig-component.html',
  styleUrl: './trainig-component.css',
})
export class TrainigComponent implements OnInit {

  user: User | null= null;
  all_trainers: Trainer[] = []
  trainers: Trainer[] = []
  booking_trainer: Trainer | null = null
  trainer_object = ""
  trainer_sport = ""
  sports: string[] = []


  router = inject(Router)
  stService = inject(SportTrainerService)
  end_time = ""
  start_time = ""
  

  async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!this.user || this.user.type != "athlete"){
      this.router.navigate(["/"])
    }
    this.all_trainers = await firstValueFrom(this.stService.getActiveTrainers())
    this.trainers = [...this.all_trainers]

    let sports = await firstValueFrom(this.stService.getSports())
    for (let s of sports){
      this.sports.push(s.name)
    }

  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  book_trainer(trainer: Trainer){
    this.booking_trainer = trainer
    localStorage.setItem("trainer", JSON.stringify(trainer))
  }

  searchTrainers() {
    const objectQuery = this.trainer_object.trim().toLowerCase()
    const sportQuery = this.trainer_sport.trim().toLowerCase()

    this.trainers = this.all_trainers.filter(trainer => {
      const matchesObject =
        !objectQuery ||
        trainer.facility_name.toLowerCase().includes(objectQuery)

      const matchesSport =
        !sportQuery ||
        trainer.specialization.toLowerCase().includes(sportQuery)

      return matchesObject && matchesSport
    })

    this.booking_trainer = null
    localStorage.removeItem("trainer")
  }



}
