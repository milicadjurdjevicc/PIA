import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Facility } from '../models/facility';
import { Reservation } from '../models/reservation';
import { ReservationService } from '../services/reservation-service';
import { SportTrainerService } from '../services/sport-trainer-service';
import { Resource } from '../models/resource';
import { Trainer } from '../models/trainer';
import { FacilityService } from '../services/facility-service';

type SlotState = 'free' | 'busy' | 'selected';

interface CalendarDay {
  label: string;
  dateLabel: string;
  date: Date;
}

interface SelectedSlot {
  dayIndex: number;
  hour: number;
}

@Component({
  selector: 'app-athlete-calendat-component',
  imports: [FormsModule],
  templateUrl: './athlete-calendat-component.html',
  styleUrl: './athlete-calendat-component.css',
})
export class AthleteCalendatComponent implements OnInit {

  router = inject(Router)
  reservationService = inject(ReservationService)
  stService = inject(SportTrainerService)
  facilittyService = inject(FacilityService)

  object: Facility | null = null
  week_start = this.getWeekStart(new Date())
  days: CalendarDay[] = []
  hours: number[] = []
  selected_resource = new Resource()
  selected_slot: SelectedSlot | null = null
  resources: Facility['resources'] = []
  selected_resource_index = 0
  reservations: Reservation[] = []
  reservation_duration = 1
  reservation_sport = ''
  reservation_type = 'reservation'
  form_msg = ''
  submitting = false
  sports: string[] = []
  trainer: Trainer | null = null

  private occupiedSlots = new Set<string>()

  async ngOnInit() {
    this.object = JSON.parse(localStorage.getItem('object') || 'null')
    if (!this.object) {
      this.router.navigate([''])
      return
    }

    this.trainer = JSON.parse(localStorage.getItem('trainer') || 'null')

    let sports = await firstValueFrom(this.stService.getSports())
    for (let s of sports){
      this.sports.push(s.name)
    }

    this.resources = this.object.resources ?? []

    //dohvati filtere i filtriraj resurse
    const filters = JSON.parse(localStorage.getItem('filters') || '{}')

    if (filters.sport) {
      this.resources = this.resources.filter(r => r.sports.includes(filters.sport))
    }
    if (filters.type) {
      if (filters.type === 'open') {
        this.resources = this.resources.filter(r => r.open === true)
      } else if (filters.type === 'closed') {
        this.resources = this.resources.filter(r => r.open === false)
      }
    }
    if (filters.free) {}

    this.selected_resource_index = 0
    this.selected_resource = this.resources[this.selected_resource_index] ?? null
    if (this.trainer){
      this.object = await firstValueFrom(this.facilittyService.find(this.trainer.facility_pib))
      console.log(this.object)
      this.selected_resource = this.object.resources.find(r => r.name === this.trainer!.court!.name) !

    }
    this.hours = this.buildHours()
    this.refreshWeek()
    await this.loadReservations()
  }

  previousWeek() {
    this.week_start = this.addDays(this.week_start, -7)
    this.refreshWeek()
    this.clearSelection()
  }

  nextWeek() {
    this.week_start = this.addDays(this.week_start, 7)
    this.refreshWeek()
    this.clearSelection()
  }

  selectSlot(dayIndex: number, hour: number) {
    if (this.slotState(dayIndex, hour) !== 'free') {
      return
    }

    this.selected_slot = { dayIndex, hour }
    this.form_msg = ''
  }

  async previousResource() {
    if (!this.resources.length) {
      return
    }

    this.selected_resource_index = (this.selected_resource_index - 1 + this.resources.length) % this.resources.length
    this.selected_resource = this.resources[this.selected_resource_index] ?? null
    await this.loadReservations()
  }

  async nextResource() {
    if (!this.resources.length) {
      return
    }

    this.selected_resource_index = (this.selected_resource_index + 1) % this.resources.length
    this.selected_resource = this.resources[this.selected_resource_index] ?? null
    await this.loadReservations()
  }

  slotState(dayIndex: number, hour: number): SlotState {
    if (this.selected_slot?.dayIndex === dayIndex && this.selected_slot.hour === hour) {
      return 'selected'
    }

    if (this.isBusy(dayIndex, hour)) {
      return 'busy'
    }

    return 'free'
  }

  isBusy(dayIndex: number, hour: number) {
    return this.occupiedSlots.has(this.slotKey(this.days[dayIndex].date, hour))
  }

  get currentRangeLabel() {
    const end = this.addDays(this.week_start, 6)
    return `${this.formatDateRange(this.week_start)} - ${this.formatDateRange(end)}.`
  }

  get selectedReservationDateLabel() {
    const date = this.getSelectedDateTime()
    return date ? this.formatDetailedDate(date) : ''
  }

  get selectedReservationTimeLabel() {
    return this.selected_slot ? `${this.selected_slot.hour.toString().padStart(2, '0')}:00` : ''
  }

  get maxSelectableDuration() {
    if (!this.selected_slot) {
      return 1
    }

    const endHour = this.object?.working_hours?.[1] ?? 22
    return Math.max(1, endHour - this.selected_slot.hour + 1)
  }

  async submitReservation() {
    if (!this.object || !this.selected_slot || !this.selected_resource) {
      this.form_msg = 'Izaberite slobodan termin i resurs.'
      return
    }

    const user = JSON.parse(localStorage.getItem('user') || 'null')
    if (!user) {
      this.form_msg = 'Morate biti prijavljeni da biste rezervisali termin.'
      return
    }

    let sport = this.reservation_sport.trim()
    if (this.trainer){
      sport = this.trainer.specialization
    }
    if (!sport) {
      this.form_msg = 'Unesite sport za rezervaciju.'
      return
    }

    this.reservation_duration = Math.min(Math.max(1, Math.floor(this.reservation_duration || 1)), this.maxSelectableDuration)

    const date = this.getSelectedDateTime()
    if (!date) {
      this.form_msg = 'Izaberite termin na tabeli.'
      return
    }

    this.submitting = true
    this.form_msg = ''

    try {
      let new_reservation: Reservation = {
        user: user.username,
        facility: this.object,
        date,
        duration: this.reservation_duration,
        sport,
        status: 'cekanje',
        court: this.selected_resource.name,
        type: this.reservation_type,
        trainer: null,
      }

      if (this.trainer){
        new_reservation.trainer = this.trainer
        new_reservation.type = 'training'
        new_reservation.status=  ""
      }

      const response = await firstValueFrom(this.reservationService.reserve(new_reservation))

      if (response === 'OK') {
        this.reservation_sport = ''
        this.reservation_duration = 1
        this.reservation_type = 'reservation'
        await this.loadReservations()
        this.form_msg = response
        return
      }

      this.form_msg = response
    } catch (error) {
      console.error(error)
      this.form_msg = 'Greška prilikom rezervacije.'
    } finally {
      this.submitting = false
    }
  }

  private refreshWeek() {
    this.days = Array.from({ length: 7 }, (_, dayIndex) => {
      const date = this.addDays(this.week_start, dayIndex)
      return {
        label: ['PON', 'UTO', 'SRI', 'CET', 'PET', 'SUB', 'NED'][dayIndex],
        dateLabel: this.formatShortDate(date),
        date,
      }
    })
    this.rebuildOccupiedSlots()
  }

  private clearSelection() {
    this.selected_slot = null
    this.form_msg = ''
  }

  private buildHours() {
    const startHour = this.object?.working_hours?.[0] ?? 8
    const endHour = this.object?.working_hours?.[1] ?? 22
    const normalizedStart = Math.max(0, Math.min(23, Math.floor(startHour)))
    const normalizedEnd = Math.max(normalizedStart, Math.min(23, Math.floor(endHour)))

    return Array.from({ length: normalizedEnd - normalizedStart + 1 }, (_, index) => normalizedStart + index)
  }

  private async loadReservations() {
    if (!this.object || !this.selected_resource) {
      this.reservations = []
      this.occupiedSlots = new Set<string>()
      this.clearSelection()
      return
    }

    this.reservations = await firstValueFrom(this.reservationService.getForFacilityAndCourt(this.object.pib, this.selected_resource.name)) ?? []
    this.rebuildOccupiedSlots()
    this.clearSelection()
  }

  private rebuildOccupiedSlots() {
    const occupied = new Set<string>()

    for (const reservation of this.reservations) {
      const start = new Date(reservation.date)
      const duration = Math.max(1, Number(reservation.duration) || 1)

      for (let offset = 0; offset < duration; offset++) {
        const slotDate = new Date(start)
        slotDate.setHours(slotDate.getHours() + offset)
        occupied.add(this.slotKey(slotDate, slotDate.getHours()))
      }
    }

    this.occupiedSlots = occupied
  }

  private slotKey(date: Date, hour: number) {
    return `${this.formatDateKey(date)}-${hour}`
  }

  private formatDateKey(date: Date) {
    const year = date.getFullYear()
    const month = `${date.getMonth() + 1}`.padStart(2, '0')
    const day = `${date.getDate()}`.padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  private getWeekStart(date: Date) {
    const weekStart = new Date(date)
    const day = weekStart.getDay()
    const diff = day === 0 ? -6 : 1 - day
    weekStart.setDate(weekStart.getDate() + diff)
    weekStart.setHours(0, 0, 0, 0)
    return weekStart
  }

  private addDays(date: Date, days: number) {
    const nextDate = new Date(date)
    nextDate.setDate(nextDate.getDate() + days)
    return nextDate
  }

  private formatShortDate(date: Date) {
    const day = date.getDate().toString().padStart(2, '0')
    const month = this.monthNamesShort[date.getMonth()]
    return `${day}. ${month}`
  }

  private formatDateRange(date: Date) {
    const day = date.getDate()
    const month = this.monthNamesLong[date.getMonth()]
    return `${day}. ${month} ${date.getFullYear()}`
  }

  private formatDetailedDate(date: Date) {
    const weekday = ['Nedelja', 'Ponedeljak', 'Utorak', 'Sreda', 'Četvrtak', 'Petak', 'Subota'][date.getDay()]
    const day = date.getDate().toString().padStart(2, '0')
    const month = this.monthNamesLong[date.getMonth()]
    return `${weekday}, ${day}. ${month} ${date.getFullYear()}`
  }

  private getSelectedDateTime() {
    if (!this.selected_slot) {
      return null
    }

    const day = this.days[this.selected_slot.dayIndex]
    if (!day) {
      return null
    }

    const date = new Date(day.date)
    date.setHours(this.selected_slot.hour, 0, 0, 0)
    return date
  }

  private readonly monthNamesShort = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec']

  private readonly monthNamesLong = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar']
}
