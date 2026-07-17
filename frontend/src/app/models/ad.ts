import { Applicant } from "./Applicants";
import { Sport } from "./sport";
import { User } from "./user";

export class Ad{
    owner: User | null = null
    sport: Sport | null = null
    city = ""
    date = new Date()
    remaining_number = 0
    applicants: Applicant[] = []
    active = true
}