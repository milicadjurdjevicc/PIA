import { Applicant } from "./Applicants";
import { Sport } from "./sport";
import { User } from "./user";

export class Ad{
    owner = ""
    sport = ""
    city = ""
    date = new Date()
    remaining_number = 0
    duration = 0
    applicants: Applicant[] = []
    active = true
}