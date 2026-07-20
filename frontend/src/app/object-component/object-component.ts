import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../models/user';

@Component({
  selector: 'app-object-component',
  imports: [],
  templateUrl: './object-component.html',
  styleUrl: './object-component.css',
})
export class ObjectComponent implements OnInit {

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
