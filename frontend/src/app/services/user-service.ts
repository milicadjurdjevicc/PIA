import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  uri = 'http://localhost:4000/users';

  private http = inject(HttpClient)

  login(username: string, password: string, type: string) {
    
    const data = {
      username: username,
      password: password,
      type: type
    };
    console.log(data)
    return this.http.post<User>(`${this.uri}/login`, data);
  }

  get_user_by_username(username: string) {
    console.log(username)
    const data = {
      username: username
    };
    return this.http.post<User>(`${this.uri}/getUser`, data);
  }

  get_user_by_email(email: string) {
    const data = {
      email: email
    };
    return this.http.post<User>(`${this.uri}/getUserByEmail`, data);
  }

  register(user: User) {
    return this.http.post<string>(`${this.uri}/register`, user);
  }

  update_user(user: User) {
    return this.http.post<string>(`${this.uri}/updateUser`, user);
  }

  request_password_reset(username: string, email: string, type: string) {
    return this.http.post<{token: string}>(`${this.uri}/requestPasswordReset`, {
      username,
      email,
      type
    });
  }

  validate_password_reset_token(token: string) {
    return this.http.post<{valid: boolean, username?: string}>(
      `${this.uri}/validatePasswordResetToken`,
      {token}
    );
  }

  reset_password(token: string, password: string) {
    return this.http.post<string>(`${this.uri}/resetPassword`, {token, password});
  }

  get_unapproved_users() {
    return this.http.get<User[]>(`${this.uri}/getUnapprovedUsers`);
  }

  get_approved_users() {
    return this.http.get<User[]>(`${this.uri}/getApprovedUsers`);
  }

  approve_user(username: string) {
    const data = {
      username: username
    };
    return this.http.post<string>(`${this.uri}/approveUser`, data);
  }

  delete_user(user:User){
    return this.http.post<string>(`${this.uri}/deleteUser`, user);
  }
}
