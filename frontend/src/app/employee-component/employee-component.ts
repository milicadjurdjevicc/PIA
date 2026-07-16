import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User } from '../models/user';

@Component({
  selector: 'app-employee-component',
  imports: [RouterLink],
  templateUrl: './employee-component.html',
  styleUrl: './employee-component.css',
})
export class EmployeeComponent implements OnInit {

  user: User | null= null;

  ngOnInit(): void {
    this.user = JSON.parse(localStorage.getItem('ulogovan') || 'null');
  }

  logout(){
    localStorage.removeItem('ulogovan');
    this.user = null;
  }

}