import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../services/user-service';
import { Facility } from '../models/facility';
import { User } from '../models/user';
import { FacilityService } from '../services/facility-service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-start-component',
  imports: [RouterLink],
  templateUrl: './start-component.html',
  styleUrl: './start-component.css',
})
export class StartComponent implements OnInit{

  userService = inject(UserService)
  facilityService = inject(FacilityService)
  facilities: Facility [] = []
  user: User | null = null

  async ngOnInit(){
    this.facilities = await firstValueFrom(this.facilityService.getApproved())
    this.user = JSON.parse(localStorage.getItem("user") || "null")
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }


}
