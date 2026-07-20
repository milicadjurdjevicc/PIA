import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router, RouterLink } from '@angular/router';
import { Facility } from '../models/facility';
import { firstValueFrom } from 'rxjs';
import { FacilityService } from '../services/facility-service';

@Component({
  selector: 'app-admin-object-component',
  imports: [RouterLink],
  templateUrl: './admin-object-component.html',
  styleUrl: './admin-object-component.css',
})
export class AdminObjectComponent implements OnInit{

  user:User  | null= null
  facilities: Facility[] = []


  router = inject(Router)
  facilityService = inject(FacilityService)

 async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem("user") || "null");
    if (!this.user || this.user.type !== "admin") {
      this.router.navigate(["/"]);
    }
    this.facilities = await firstValueFrom(this.facilityService.getUnapproved())
    console.log(this.facilities)
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  async approve(facility: Facility){
    facility.approved = true
    await firstValueFrom(this.facilityService.update(facility))
    console.log(facility)
    this.ngOnInit()
  }

}
