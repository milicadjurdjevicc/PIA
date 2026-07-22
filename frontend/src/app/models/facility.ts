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
  working_hours = [0,24] //[from, to]
  allowed_penalties = 1
  description = ""
  approved = false
  gallery : string[] = [] //mozda stavi galeriju u resurs a onda za sve samo upitom dohvati iz svih resursa
  likes: Like[] = []
  comments: Comment[] = []
  sports: string[] = []
  price = 0
  resources: Resource[] = []

}