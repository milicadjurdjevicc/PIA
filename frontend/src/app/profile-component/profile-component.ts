import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router} from '@angular/router';
import { Facility } from '../models/facility';
import { FacilityService } from '../services/facility-service';
import { firstValueFrom } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { SportTrainerService } from '../services/sport-trainer-service';
import { createAvatar } from '@dicebear/core';
import { avataaars } from '@dicebear/collection';
import { UserService } from '../services/user-service';
import { Reservation } from '../models/reservation';
import { ReservationService } from '../services/reservation-service';
import { CatalogService } from '../services/catalog-service';
import { Order } from '../models/order';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { Chart, registerables } from 'chart.js';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


Chart.register(...registerables);

@Component({
  selector: 'app-profile-component',
  imports: [FormsModule, BaseChartDirective],
  templateUrl: './profile-component.html',
  styleUrl: './profile-component.css',
})
export class ProfileComponent implements OnInit {

  user: User | null= null;
  owned_objects: Facility[] = []
  insert = false;
  json = false
  new_object: Facility = new Facility()
  msg = ""
  sports: string[] = []
  json_file = null
  reservations: Reservation[] = []
  page = "data"

  sorting = [1,1,1,1,1, 1]


  new_image = ""
  avatar = false
  image_change = false
  user_msg = ""
  selected_sports: string[] = []

  facilityService = inject(FacilityService)
  router = inject(Router)
  stService = inject(SportTrainerService)
  userService = inject(UserService)
  reservationService = inject(ReservationService)
  catalogService = inject(CatalogService)

  orders: Order[] = []
  total_spent = 0

  private readonly chartColors = {
    teal: '#0f766e',
    tealLight: 'rgba(20, 184, 166, 0.28)',
    grid: 'rgba(148, 163, 184, 0.22)',
    text: '#475569'
  }

  barChartType: 'bar' = 'bar';
  barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: this.chartColors.text, usePointStyle: true }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: this.chartColors.text }
      },
      y: {
        beginAtZero: true,
        grid: { color: this.chartColors.grid },
        ticks: { color: this.chartColors.text, precision: 0 }
      }
    }
  };
  barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Broj rezervacija',
        backgroundColor: this.chartColors.teal,
        hoverBackgroundColor: '#115e59',
        borderRadius: 7,
        borderSkipped: false
      }
    ]
  };
  lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: this.chartColors.text, usePointStyle: true }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: this.chartColors.text }
      },
      y: {
        beginAtZero: true,
        grid: { color: this.chartColors.grid },
        ticks: { color: this.chartColors.text, precision: 0 }
      }
    }
  };
  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [""],

    datasets: [
      {
        label: "",
        data: [0],
        fill: true,
        tension: 0.35,
        borderColor: this.chartColors.teal,
        backgroundColor: this.chartColors.tealLight,
        pointBackgroundColor: this.chartColors.teal,
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6
      }
    ]
  };

  async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!this.user){
      this.router.navigate(["/"])
      return 
    }

    this.user = await firstValueFrom(this.userService.get_user_by_username(this.user.username))
    this.selected_sports = this.user!.favorite_sports
    this.new_image = this.user!.image

    this.owned_objects = await firstValueFrom(this.facilityService.getForEmployee(this.user!.username))

    let sports = await firstValueFrom(this.stService.getSports())
    for (let s of sports){
      this.sports.push(s.name)
    }

    this.reservations = await firstValueFrom(this.reservationService.getForUser(this.user.username))

    this.orders = await firstValueFrom(this.catalogService.getOrders())
    this.orders = this.orders.filter(o=>o.user === this.user!.username)
    this.total_spent = 0
    for (let order of this.orders){
      if (order.status !== "isporuceno") continue
      for (let item of order.items){
        this.total_spent += item.price * item.count
      }
    } 

    this.createChart()
    this.createMonthlyChart()
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  show_object(object: Facility){
    localStorage.setItem("object", JSON.stringify(object));
    this.router.navigate(['object'])

  }

  toggle_insert(){
    this.insert = !this.insert
    this.new_object = new Facility()
  }

  toggle_json(){
    this.json = !this.json
    this.new_object = new Facility()
  }

  async save(){

    this.msg = ""

    //prvo proveri sve sto je upisano
    if (this.new_object.address == "" || this.new_object.city == "" || this.new_object.description == "" || this.new_object.mb == "" || this.new_object.pib == 0 || this.new_object.name == ""){
      this.msg = "sva polja su obavezna"
      return
    }

    const location = this.new_object.address + ", " + this.new_object.city;

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`
    );

    const data = await response.json();

    if (data.length > 0) {
      const lat = data[0].lat;
      const lon = data[0].lon;

      this.new_object.location[0] = lat
      this.new_object.location[1] = lon
    }

    this.msg = await firstValueFrom(this.facilityService.insert(this.new_object, this.user!))
      if (this.msg === "Uspesno ubacivanje"){
      this.new_object = new Facility()
      this.insert = false
      this.owned_objects = await firstValueFrom(this.facilityService.getForEmployee(this.user!.username))
      this.ngOnInit()
    }

  }

  async save_json(){

    if (!this.json) return
    
      // slanje backendu
    this.msg = await firstValueFrom(this.facilityService.insert(this.new_object, this.user!))


  }

  async file_selected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    try {
      const text = await file.text();

      const object = JSON.parse(text);
      this.new_object = object

    } catch (err) {
      this.msg = "Selektovani fajl nije validan JSON";
    }
  }

  toggle_image_change(){
    this.image_change = !this.image_change
    this.new_image = this.user!.image
    this.avatar = false
  }

  cancel_avatar(){
    this.avatar = false
    this.new_image = this.user!.image
  }

  generate_avatar() {
    this.avatar = true;

    let randomSeed = Math.random().toString(36).substring(2);

    let avatar = createAvatar(avataaars, {
      seed: randomSeed
    });

    this.new_image = avatar.toDataUri();
  }

  image_selected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    let selected_file = input.files[0];

    const reader = new FileReader();

    reader.onload = () => {
      this.new_image = reader.result as string;
    };

    reader.readAsDataURL(selected_file);
  }
  
  async save_profile(){
    this.user_msg = ""
    //prvo provera podataka
    if (this.user!.email == "" || this.user?.lastname == "" || this.user?.name == "" || this.user?.phone == ""){
      this.user_msg = "Nijedno polje ne sme ostati prazno"
      return
    }

    let u = await firstValueFrom(this.userService.get_user_by_email(this.user!.email))
    if (u && u.username !==this.user!.username){
      this.user_msg = "Ovaj mejl se vec koristi"
      return
    }

    if (this.selected_sports.length>0){
      this.user!.favorite_sports = this.selected_sports
    }

    if (this.new_image) this.user!.image = this.new_image

    await firstValueFrom(this.userService.update_user(this.user!))

    this.ngOnInit()
    this.avatar = false
    this.image_change = false
    this.new_image = ""

  }

  
  select_sport(sport: string) {

      if (this.selected_sports.includes(sport)) {
          this.selected_sports = this.selected_sports.filter(s => s !== sport);
      } else if (this.selected_sports.length < 5) {
          this.selected_sports.push(sport);
      }
      else{
        this.msg = "Mozete izabrati maksimalno 5 sportova";
      }
  }

  async get_object_name(pib: number) {
    let object = await firstValueFrom(this.facilityService.find(pib))
    return object.name
  }

  async get_object_city(pib: number) {
    let object = await firstValueFrom(this.facilityService.find(pib))
    return object.city
  }

  format_start_to_end(reservation: Reservation): string {
    const start = new Date(reservation.date);

    const end = new Date(start);
    end.setHours(end.getHours() + reservation.duration);

    const formatDateTime = (date: Date): string => {
      return date.toLocaleString("sr-RS", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
    };

    return `${formatDateTime(start)} - ${formatDateTime(end)}`;
  }

  async cancel_reservation(reservation: Reservation) {
    reservation.status = "otkazano"
    await firstValueFrom(this.reservationService.updateReservation(reservation))
  }

  is_cancelable(reservation: Reservation) {
    let now = new Date();
    let reservationDate = new Date(reservation.date);
    let diffInMs = reservationDate.getTime() - now.getTime();
    let diffInHours = diffInMs / (1000 * 60 * 60);
    return diffInHours >= 12 && reservation.status !== "otkazano";
  }

  sort(index: number) {
    switch(index){
      case(0):{
        this.reservations.sort((a, b) => {return a.facility.name.localeCompare(b.facility.name)*this.sorting[index]})
        break
      }
      case(1):{
        this.reservations.sort((a, b) => {return a.facility.city.localeCompare(b.facility.city)*this.sorting[index]})
        break
      }
      case(2):{
        this.reservations.sort((a, b) => {return a.court.localeCompare(b.court)*this.sorting[index]})
        break
      }
      case(3):{
        this.reservations.sort((a, b) => {return a.sport.localeCompare(b.sport)*this.sorting[index]})
        break
      }
      case(5):{
        this.reservations.sort((a, b) => {return a.status.localeCompare(b.status)*this.sorting[index]})
        break
      }
      case(4):{
        this.reservations.sort((a, b) => {return (new Date(a.date).getTime() - new Date(b.date).getTime())*this.sorting[index]})
        break
      }
    }
    this.sorting[index] *= -1
  }

  change_page(page: string){
    this.page = page
  }

  check_passed(date: Date){
    let now = new Date()
    return new Date(date).getTime() < now.getTime()
  }

  async cancel_order(order: Order){
    order.status = "otkazano"
    let products = await firstValueFrom(this.catalogService.getProducts())
    for (let item of order.items){
      let product = products.find(p=>p.name === item.name && p.facility === order.facility)
      product!.availability += item.count
      await firstValueFrom(this.catalogService.updateProduct(product!))
    }
    await firstValueFrom(this.catalogService.updateOrder(order))
  }

  createChart() {
    const counts: { [sport: string]: number } = {};

    let reservations = this.reservations.filter(r => r.status === "potvrdjeno");

    for (const reservation of reservations) {
      if (counts[reservation.sport]) {
        counts[reservation.sport]++;
      } else {
        counts[reservation.sport] = 1;
      }
    }

    this.barChartData = {
      labels: Object.keys(counts),
      datasets: [
        {
          data: Object.values(counts),
          label: 'Broj rezervacija',
          backgroundColor: this.chartColors.teal,
          hoverBackgroundColor: '#115e59',
          borderRadius: 7,
          borderSkipped: false
        }
      ]
    };
  }


  createMonthlyChart() {

    const monthlyCounts = new Array(12).fill(0);

    for (const reservation of this.reservations) {
      const date = new Date(reservation.date);
      const month = date.getMonth();
      monthlyCounts[month]++;
    }

    this.lineChartData = {
      labels: [
        'Januar',
        'Februar',
        'Mart',
        'April',
        'Maj',
        'Jun',
        'Jul',
        'Avgust',
        'Septembar',
        'Oktobar',
        'Novembar',
        'Decembar'
      ],

      datasets: [
        {
          label: 'Broj rezervacija',
          data: monthlyCounts,
          fill: true,
          tension: 0.35,
          borderColor: this.chartColors.teal,
          backgroundColor: this.chartColors.tealLight,
          pointBackgroundColor: this.chartColors.teal,
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        }
      ]
    };
  }

  async generate_resource(month: number) {

    this.reservations = await firstValueFrom(this.reservationService.getForEmployee(this.user!.username))

    const year = new Date().getFullYear()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const months = ["Januar", "Februar", "Mart", "April", "Maj", "Jun", "Jul", "Avgust", "Septembar", "Oktobar", "Novembar", "Decembar"]
    const monthName = months[month]

    const resourcesByFacility = await Promise.all(
      this.owned_objects.map(async facility => ({
        facility,
        resources: await firstValueFrom(this.facilityService.getResources(facility.pib))
      }))
    )

    const occupancy = new Map<string, {
      facility: string,
      resource: string,
      reserved: number,
      total: number
    }>()

    for (const entry of resourcesByFacility) {
      const workingHoursPerDay = Math.max(
        0,
        entry.facility.working_hours[1] - entry.facility.working_hours[0]
      )

      for (const resource of entry.resources) {
        const key = `${entry.facility.pib}|${resource.name}`
        occupancy.set(key, {
          facility: entry.facility.name,
          resource: resource.name,
          reserved: 0,
          total: daysInMonth * workingHoursPerDay
        })
      }
    }

    for (const reservation of this.reservations) {
      const reservationDate = new Date(reservation.date)

      if (
        isNaN(reservationDate.getTime()) ||
        reservationDate.getMonth() !== month ||
        reservationDate.getFullYear() !== year ||
        reservation.status === "otkazano" ||
        reservation.status === "odbijena"
      ) {
        continue
      }

      const key = `${reservation.facility.pib}|${reservation.court}`
      const resourceOccupancy = occupancy.get(key)

      if (resourceOccupancy) {
        resourceOccupancy.reserved += Number(reservation.duration) || 0
      }
    }

    const pdf = new jsPDF();

    pdf.setFillColor(15, 118, 110);
    pdf.rect(0, 0, 210, 30, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(17);
    pdf.text("Izvestaj o popunjenosti terena", 105, 14, { align: "center" });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text(`Mesec: ${monthName} ${year}.`, 105, 22, { align: "center" });

    autoTable(pdf, {
      startY: 38,
      head: [["Objekat", "Element", "Rezervisano sati", "Dostupno sati", "Popunjenost"]],
      body: Array.from(occupancy.values())
        .sort((first, second) =>
          first.facility.localeCompare(second.facility) ||
          first.resource.localeCompare(second.resource)
        )
        .map(data => {
          const percentage = data.total > 0
            ? Math.min(100, (data.reserved / data.total) * 100)
            : 0

          return [
            data.facility,
            data.resource,
            data.reserved,
            data.total,
            percentage.toFixed(2) + "%"
          ]
        }),
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 10,
        textColor: [51, 65, 85],
        lineColor: [219, 228, 238],
        lineWidth: 0.2,
        cellPadding: 4
      },
      headStyles: {
        fillColor: [15, 118, 110],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [240, 253, 250]
      }
    });

    pdf.save(`popunjenost-terena-${month + 1}-${year}.pdf`);

  }

  async generate_traffic(month: number) {

    let orders = await firstValueFrom(this.catalogService.getOrders())
    const year = new Date().getFullYear()
    const months = ["Januar", "Februar", "Mart", "April", "Maj", "Jun", "Jul", "Avgust", "Septembar", "Oktobar", "Novembar", "Decembar"]
    const monthName = months[month]

    orders = orders.filter(order => {
      const orderDate = new Date(order.date)

      return (
        this.owned_objects.some(facility => facility.pib === order.facility) &&
        order.status === "isporuceno" &&
        !isNaN(orderDate.getTime()) &&
        orderDate.getMonth() === month &&
        orderDate.getFullYear() === year
      )
    })

    const trafficByProduct = new Map<string, {
      facility: string,
      product: string,
      quantity: number,
      revenue: number
    }>()

    for (const order of orders) {
      for (const item of order.items) {
        const key = `${order.facility}|${item.name}`
        const current = trafficByProduct.get(key) ?? {
          facility: order.facility_name,
          product: item.name,
          quantity: 0,
          revenue: 0
        }

        current.quantity += item.count
        current.revenue += item.price * item.count
        trafficByProduct.set(key, current)
      }
    }

    const totalRevenue = Array.from(trafficByProduct.values())
      .reduce((total, item) => total + item.revenue, 0)

    const pdf = new jsPDF()

    pdf.setFillColor(15, 118, 110)
    pdf.rect(0, 0, 210, 30, "F")
    pdf.setTextColor(255, 255, 255)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(17)
    pdf.text("Izvestaj o prometu opreme", 105, 14, { align: "center" })
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(10)
    pdf.text(`Mesec: ${monthName} ${year}.`, 105, 22, { align: "center" })

    pdf.setTextColor(51, 65, 85)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(11)
    pdf.text(`Broj realizovanih porudzbina: ${orders.length}`, 14, 40)
    pdf.text(`Ukupan promet: ${totalRevenue.toFixed(2)}`, 14, 47)

    const tableRows = Array.from(trafficByProduct.values())
      .sort((first, second) =>
        first.facility.localeCompare(second.facility) ||
        first.product.localeCompare(second.product)
      )
      .map(item => [
        item.facility,
        item.product,
        item.quantity,
        item.revenue.toFixed(2)
      ])

    autoTable(pdf, {
      startY: 54,
      head: [["Objekat", "Proizvod", "Prodata kolicina", "Promet"]],
      body: tableRows.length > 0
        ? tableRows
        : [["-", "Nema realizovanog prometa za izabrani mesec", "-", "0.00"]],
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 10,
        textColor: [51, 65, 85],
        lineColor: [219, 228, 238],
        lineWidth: 0.2,
        cellPadding: 4
      },
      headStyles: {
        fillColor: [15, 118, 110],
        textColor: [255, 255, 255],
        fontStyle: "bold"
      },
      alternateRowStyles: {
        fillColor: [240, 253, 250]
      },
      foot: [["", "", "Ukupno", totalRevenue.toFixed(2)]],
      footStyles: {
        fillColor: [204, 251, 241],
        textColor: [17, 94, 89],
        fontStyle: "bold"
      }
    })

    pdf.save(`promet-opreme-${month + 1}-${year}.pdf`)

  }
}

