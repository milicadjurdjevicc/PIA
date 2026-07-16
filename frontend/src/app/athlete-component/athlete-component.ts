import { Component, OnInit } from '@angular/core';
import { User } from '../models/user';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-athlete-component',
  imports: [RouterLink],
  templateUrl: './athlete-component.html',
  styleUrl: './athlete-component.css',
})
export class AthleteComponent implements OnInit {

  user: User | null= null;

  ngOnInit(): void {
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    console.log(this.user?.image)
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

}
