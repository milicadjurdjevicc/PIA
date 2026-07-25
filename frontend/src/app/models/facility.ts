import { Comment } from "./comment"
import { Like } from "./like"
import { Resource } from "./resource"

export class Facility {
  name = ""
  address = ""
  pib = 0 //mora da bude devetocifreni broj
  mb = "" //maticni broj
  employee1 = ""
  employee2 = ""
  city = ""
  location = ["", ""] //latitude, longitude
  working_hours = [8, 20] //[from, to]
  allowed_penalties = 1
  description = ""
  approved = false
  likes: Like[] = []
  comments: Comment[] = []
  sports: string[] = []
  price = 0
  resources: Resource[] = []

}