import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../services/user-service';
import { Facility } from '../models/facility';
import { User } from '../models/user';
import { FacilityService } from '../services/facility-service';
import { firstValueFrom } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { SportTrainerService } from '../services/sport-trainer-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-start-component',
  imports: [FormsModule],
  templateUrl: './start-component.html',
  styleUrl: './start-component.css',
})
export class StartComponent implements OnInit{

  userService = inject(UserService)
  facilityService = inject(FacilityService)
  stService = inject(SportTrainerService)
  router = inject(Router)

  facilities: Facility [] = []
  liked_facilities: Facility[] = []
  all_facilities: Facility[]=[]
  user: User | null = null

  cities: string[] = []
  sports: string[] = []

  sorting = [1, 1, 1]

  search_text = ""
  selected_cities: string[] = []
  selected_sport = ""
  type = ""
  free = false

  async ngOnInit(){
    this.facilities = await firstValueFrom(this.facilityService.getApproved())
    this.all_facilities = this.facilities
    
    this.liked_facilities = this.all_facilities.map(f => ({
      ...f,
      likes: f.likes.filter(like => like.positive)
    }));
    this.liked_facilities.sort((a, b)=> {return a.likes.length - b.likes.length})
    
    for (let f of this.all_facilities){
      if (!this.cities.includes(f.city)) this.cities.push(f.city)
    }

    let sports = await firstValueFrom(this.stService.getSports())
    for (let s of sports){
      this.sports.push(s.name)
    }

    this.user = JSON.parse(localStorage.getItem("user") || "null")
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  select_city(city:string){
    if (this.selected_cities.includes(city)){
      this.selected_cities = this.selected_cities.filter(c => c!== city)
    }
    else{
      this.selected_cities.push(city)
    }
    console.log(this.selected_cities)
  }

  search(){
    this.facilities = this.all_facilities
    if (this.search_text){
      this.facilities = this.facilities.filter(f=> f.name.toLowerCase().includes(this.search_text.toLowerCase()))
    }
    if (this.selected_cities.length>0){
      this.facilities = this.facilities.filter(f=>this.selected_cities.includes(f.city))
    }
    if (this.selected_sport){
      this.facilities = this.facilities.filter(f=>f.sport===this.selected_sport)
    }
    if (this.type){
      if (this.type === "open")
         this.facilities = this.facilities.filter(facility =>facility.resources.some(resource => resource.open === true));
      else 
        this.facilities = this.facilities.filter(facility =>facility.resources.some(resource => resource.open === false));
    }
    if (this.free){

    }

  }

  details(facility: Facility){
    localStorage.setItem("object", JSON.stringify(facility))
    this.router.navigate(["/object"])
  }

  sort(index: number){
    switch(index){
      case(0):{
        this.facilities.sort((a, b) => {return a.name.localeCompare(b.name)*this.sorting[index]})
        break
      }
      case(1):{
        this.facilities.sort((a, b) => {return a.city.localeCompare(b.city)*this.sorting[index]})
        break
      }
      case(2):{
        this.facilities.sort((a, b) => {return a.sport.localeCompare(b.sport)*this.sorting[index]})
        break
      }
    }
    this.sorting[index] *= -1
  }


}
