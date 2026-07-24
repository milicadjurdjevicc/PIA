import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Sport } from '../models/sport';
import { Trainer } from '../models/trainer';

@Injectable({
  providedIn: 'root',
})
export class SportTrainerService {

  uri = 'http://localhost:4000/st';

  private http = inject(HttpClient)

  getSports(){
    return this.http.get<Sport[]>(`${this.uri}/getSports`)
  }

  getAllTrainers(){
    return this.http.get<Trainer[]>(`${this.uri}/getTrainers`)
  }

  insertSport(sport: Sport){
    return this.http.post<string>(`${this.uri}/insertSport`, sport)
  }

  insertTrainer(trainer:Trainer){
    return this.http.post<string>(`${this.uri}/insertTrainer`, trainer)
  }

  editTrainer(trainer: Trainer){
    return this.http.post<string>(`${this.uri}/updateTrainer`, trainer)
  }

  existTrainer(name: string){
    let data = {
      name: name
    }
    return this.http.post<Trainer>(`${this.uri}/existTrainer`, data)
  }

  getActiveTrainers(){
    return this.http.get<Trainer[]>(`${this.uri}/getActiveTrainers`)
  }
  
  
}
