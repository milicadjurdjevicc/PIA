import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router } from '@angular/router';
import { Trainer } from '../models/trainer';
import { SportTrainerService } from '../services/sport-trainer-service';
import { firstValueFrom } from 'rxjs/internal/firstValueFrom';

@Component({
  selector: 'app-trainig-component',
  imports: [],
  templateUrl: './trainig-component.html',
  styleUrl: './trainig-component.css',
})
export class TrainigComponent implements OnInit {

  user: User | null= null;
  trainers: Trainer[] = []

  router = inject(Router)
  stService = inject(SportTrainerService)
  

  async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!this.user || this.user.type != "athlete"){
      this.router.navigate(["/"])
    }
    this.trainers = await firstValueFrom(this.stService.getAllTrainers())

  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

}
