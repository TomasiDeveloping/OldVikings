import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateGreetingDto, GreetingModel } from '../models/greeting.model';
import { environment } from '../../environments/environment';


@Service()
export class GreetingService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiBaseUrl}/greetings`;

  public getGreetings(): Observable<GreetingModel[]> {
    return this.http.get<GreetingModel[]>(this.apiUrl)
  }

  public createGreeting(dto: CreateGreetingDto): Observable<GreetingModel> {
    return this.http.post<GreetingModel>(this.apiUrl, dto)
  }
}
