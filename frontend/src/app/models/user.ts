import { Sport } from "./sport"

export class User{
  name = ""
  lastname = ""
  username = ""
  password = ""
  email = ""
  type = ""
  phone= ""
  image = ""
  favorite_sports: Sport[] = []
  approved = false
}