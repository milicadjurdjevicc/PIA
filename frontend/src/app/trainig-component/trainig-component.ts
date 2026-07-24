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
  trainers: Trainer[] = []
  booking_trainer: Trainer | null = null
  trainer_object = ""
  trainer_sport = ""


  router = inject(Router)
  stService = inject(SportTrainerService)
  end_time = ""
  start_time = ""
  

  async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!this.user || this.user.type != "athlete"){
      this.router.navigate(["/"])
    }
    this.trainers = await firstValueFrom(this.stService.getActiveTrainers())

  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  confirm_booking(){
  }

  book_trainer(trainer: Trainer){
    this.booking_trainer = trainer
    localStorage.setItem("trainer", JSON.stringify(trainer))
  }



}
