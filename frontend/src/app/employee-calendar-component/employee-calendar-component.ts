import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Facility } from '../models/facility';
import { Reservation } from '../models/reservation';
import { Resource } from '../models/resource';
import { User } from '../models/user';
import { FacilityService } from '../services/facility-service';
import { ReservationService } from '../services/reservation-service';

type CellKind = 'free' | 'reservation' | 'training';

interface CalendarDay {
  label: string;
  dateLabel: string;
  date: Date;
}

interface CalendarCell {
  kind: CellKind;
  label: string;
  timeLabel: string;
  isStart: boolean;
  reservationId?: string;
}

@Component({
  selector: 'app-employee-calendar-component',
  imports: [FormsModule],
  templateUrl: './employee-calendar-component.html',
  styleUrl: './employee-calendar-component.css',
})
export class EmployeeCalendarComponent implements OnInit {

  router = inject(Router)
  facilityService = inject(FacilityService)
  reservationService = inject(ReservationService)

  user: User | null = null
  facilities: Facility[] = []
  resources: Resource[] = []
  selectedFacilityIndex = 0
  selectedResourceIndex = 0

  weekStart = this.getWeekStart(new Date())
  days: CalendarDay[] = []
  hours: number[] = []
  reservations: Reservation[] = []
  draggedReservationId: string | null = null
  dropTargetKey: string | null = null

  private occupiedSlots = new Map<string, CalendarCell>()

  async ngOnInit() {
    this.user = JSON.parse(localStorage.getItem('user') || 'null')
    if (!this.user || this.user.type !== 'employee') {
      this.router.navigate(['/'])
      return
    }

    this.facilities = await firstValueFrom(this.facilityService.getForEmployee(this.user.username))
    this.selectedFacilityIndex = 0
    this.resources = this.selectedFacility?.resources ?? []
    this.selectedResourceIndex = 0
    this.hours = this.buildHours()
    this.refreshWeek()
    await this.loadReservations()
  }

  previousWeek() {
    this.weekStart = this.addDays(this.weekStart, -7)
    this.refreshWeek()
  }

  nextWeek() {
    this.weekStart = this.addDays(this.weekStart, 7)
    this.refreshWeek()
  }

  async previousFacility() {
    if (!this.facilities.length) return
    this.selectedFacilityIndex = (this.selectedFacilityIndex - 1 + this.facilities.length) % this.facilities.length
    this.resources = this.selectedFacility?.resources ?? []
    this.selectedResourceIndex = 0
    await this.loadReservations()
  }

  async nextFacility() {
    if (!this.facilities.length) return
    this.selectedFacilityIndex = (this.selectedFacilityIndex + 1) % this.facilities.length
    this.resources = this.selectedFacility?.resources ?? []
    this.selectedResourceIndex = 0
    await this.loadReservations()
  }

  async onFacilityChange() {
    this.resources = this.selectedFacility?.resources ?? []
    this.selectedResourceIndex = 0
    await this.loadReservations()
  }

  async previousResource() {
    if (!this.resources.length) return
    this.selectedResourceIndex = (this.selectedResourceIndex - 1 + this.resources.length) % this.resources.length
    await this.loadReservations()
  }

  async nextResource() {
    if (!this.resources.length) return
    this.selectedResourceIndex = (this.selectedResourceIndex + 1) % this.resources.length
    await this.loadReservations()
  }

  async onResourceChange() {
    await this.loadReservations()
  }

  get selectedFacility() {
    return this.facilities[this.selectedFacilityIndex] ?? null
  }

  get selectedResource() {
    return this.resources[this.selectedResourceIndex] ?? null
  }

  get currentRangeLabel() {
    const end = this.addDays(this.weekStart, 6)
    return `${this.formatDateRange(this.weekStart)} - ${this.formatDateRange(end)}.`
  }

  get selectedFacilityLabel() {
    return this.selectedFacility ? `${this.selectedFacility.name}` : 'Nema objekata'
  }

  get selectedResourceLabel() {
    return this.selectedResource ? `${this.selectedResource.name}` : 'Nema elemenata'
  }

  get selectedFacilityNote() {
    return this.selectedFacility ? `${this.selectedFacility.city} · ${this.facilities.length} objek(a)ta` : ''
  }

  get selectedResourceNote() {
    return this.selectedResource ? `${this.selectedResource.type} · ${this.resources.length} elemenata` : ''
  }

  get canDragAndDropReservations() {
    return this.selectedResource?.open === false
  }

  get selectedFacilityPosition() {
    return this.facilities.length ? `${this.selectedFacilityIndex + 1} / ${this.facilities.length}` : ''
  }

  get selectedResourcePosition() {
    return this.resources.length ? `${this.selectedResourceIndex + 1} / ${this.resources.length}` : ''
  }

  cellState(dayIndex: number, hour: number): CellKind {
    return this.occupiedSlots.get(this.slotKey(this.days[dayIndex].date, hour))?.kind ?? 'free'
  }

  cellLabel(dayIndex: number, hour: number) {
    return this.occupiedSlots.get(this.slotKey(this.days[dayIndex].date, hour))?.label ?? ''
  }

  cellTimeLabel(dayIndex: number, hour: number) {
    return this.occupiedSlots.get(this.slotKey(this.days[dayIndex].date, hour))?.timeLabel ?? ''
  }

  cellIsStart(dayIndex: number, hour: number) {
    return this.occupiedSlots.get(this.slotKey(this.days[dayIndex].date, hour))?.isStart ?? false
  }

  cellReservationId(dayIndex: number, hour: number) {
    return this.occupiedSlots.get(this.slotKey(this.days[dayIndex].date, hour))?.reservationId ?? null
  }

  cellKey(dayIndex: number, hour: number) {
    return this.slotKey(this.days[dayIndex].date, hour)
  }

  onSlotDragStart(dayIndex: number, hour: number, event: DragEvent) {
    if (!this.canDragAndDropReservations) {
      event.preventDefault()
      return
    }

    const reservationId = this.cellReservationId(dayIndex, hour)
    if (!reservationId || !this.cellIsStart(dayIndex, hour)) {
      event.preventDefault()
      return
    }

    this.draggedReservationId = reservationId
    this.dropTargetKey = null
    event.dataTransfer?.setData('text/plain', reservationId)
  }

  onSlotDragEnd() {
    this.draggedReservationId = null
    this.dropTargetKey = null
  }

  onSlotDragOver(dayIndex: number, hour: number, event: DragEvent) {
    if (!this.canDragAndDropReservations || !this.draggedReservationId) {
      return
    }

    const reservation = this.getReservationById(this.draggedReservationId)
    if (!reservation) {
      return
    }

    const targetDate = new Date(this.days[dayIndex].date)
    targetDate.setHours(hour, 0, 0, 0)

    if (this.canMoveReservation(reservation, targetDate)) {
      event.preventDefault()
      this.dropTargetKey = this.slotKey(targetDate, hour)
    }
  }

  onSlotDrop(dayIndex: number, hour: number, event: DragEvent) {
    event.preventDefault()

    if (!this.canDragAndDropReservations) {
      return
    }

    const reservation = this.getReservationById(this.draggedReservationId)
    if (!reservation) {
      return
    }

    const targetDate = new Date(this.days[dayIndex].date)
    targetDate.setHours(hour, 0, 0, 0)

    if (!this.canMoveReservation(reservation, targetDate)) {
      this.dropTargetKey = null
      return
    }

    if (new Date(reservation.date).getTime() === targetDate.getTime()) {
      this.dropTargetKey = null
      this.draggedReservationId = null
      return
    }

    this.moveReservation(reservation, targetDate)
  }

  async loadReservations() {
    if (!this.selectedFacility || !this.selectedResource) {
      this.reservations = []
      this.occupiedSlots = new Map<string, CalendarCell>()
      return
    }

    this.reservations = await firstValueFrom(
      this.reservationService.getForFacilityAndCourt(this.selectedFacility.pib, this.selectedResource.name)
    ) ?? []

    this.rebuildOccupiedSlots()
  }

  private getReservationById(reservationId: string | null) {
    if (!reservationId) {
      return null
    }

    return this.reservations.find((reservation) => reservation._id === reservationId) ?? null
  }

  private canMoveReservation(reservation: Reservation, targetDate: Date) {
    const duration = Math.max(1, Number(reservation.duration) || 1)
    const currentStart = new Date(reservation.date)
    currentStart.setHours(currentStart.getHours(), 0, 0, 0)

    if (currentStart.getTime() === targetDate.getTime()) {
      return true
    }

    for (let offset = 0; offset < duration; offset++) {
      const slotDate = new Date(targetDate)
      slotDate.setHours(slotDate.getHours() + offset)
      const slotKey = this.slotKey(slotDate, slotDate.getHours())
      const occupied = this.occupiedSlots.get(slotKey)

      if (occupied) {
        return false
      }
    }

    return true
  }

  private async moveReservation(reservation: Reservation, targetDate: Date) {
    this.draggedReservationId = reservation._id ?? null
    this.dropTargetKey = null

    const updatedReservation: Reservation = {
      ...reservation,
      date: targetDate,
    }

    const response = await firstValueFrom(this.reservationService.updateReservation(updatedReservation))
    if (response === 'OK') {
      await this.loadReservations()
    }

    this.draggedReservationId = null
  }

  private refreshWeek() {
    this.days = Array.from({ length: 7 }, (_, dayIndex) => {
      const date = this.addDays(this.weekStart, dayIndex)
      return {
        label: ['PON', 'UTO', 'SRI', 'CET', 'PET', 'SUB', 'NED'][dayIndex],
        dateLabel: this.formatShortDate(date),
        date,
      }
    })
  }

  private buildHours() {
    const startHour = 8
    const endHour = 22
    return Array.from({ length: endHour - startHour + 1 }, (_, index) => startHour + index)
  }

  private rebuildOccupiedSlots() {
    const occupied = new Map<string, CalendarCell>()

    for (const reservation of this.reservations) {
      const start = new Date(reservation.date)
      const duration = Math.max(1, Number(reservation.duration) || 1)
      const kind: CellKind = reservation.type === 'training' ? 'training' : 'reservation'
      const end = new Date(start)
      end.setHours(end.getHours() + duration)
      const label = kind === 'training' ? 'Trening' : 'Rezervacija'
      const timeLabel = `${this.padHour(start.getHours())}:00 - ${this.padHour(end.getHours())}:00`

      for (let offset = 0; offset < duration; offset++) {
        const slotDate = new Date(start)
        slotDate.setHours(slotDate.getHours() + offset)
        const key = this.slotKey(slotDate, slotDate.getHours())

        occupied.set(key, {
          kind,
          label,
          timeLabel,
          isStart: offset === 0,
          reservationId: reservation._id,
        })
      }
    }

    this.occupiedSlots = occupied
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

  private slotKey(date: Date, hour: number) {
    return `${this.formatDateKey(date)}-${hour}`
  }

  private formatDateKey(date: Date) {
    const year = date.getFullYear()
    const month = `${date.getMonth() + 1}`.padStart(2, '0')
    const day = `${date.getDate()}`.padStart(2, '0')
    return `${year}-${month}-${day}`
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

  private padHour(hour: number) {
    return hour.toString().padStart(2, '0')
  }

  private readonly monthNamesShort = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec']

  private readonly monthNamesLong = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar']

}
