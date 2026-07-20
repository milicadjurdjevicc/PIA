import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router } from '@angular/router';

@Component({
  selector: 'app-trainig-component',
  imports: [],
  templateUrl: './trainig-component.html',
  styleUrl: './trainig-component.css',
})
export class TrainigComponent implements OnInit {

  user: User | null= null;
  router = inject(Router)

  ngOnInit(): void {
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!this.user){
      this.router.navigate(["/"])
    }
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

}
