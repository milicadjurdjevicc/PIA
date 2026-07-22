import { Facility } from "./facility"
import { Trainer } from "./trainer"
import { User } from "./user"

export class Reservation {
  _id?: string
  user = "" //username
  facility: Facility  = new Facility()
  date = new Date()
  duration = 0 //u satima
  sport = ""
  status = "" //pending, cancelled, approved, denied
  court = "" //name
  type = "" //reservation/ training
  trainer: Trainer | null = null
}