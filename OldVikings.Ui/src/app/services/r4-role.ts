import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { R4RoleModel } from '../models/r4Role.model';

@Service()
export class R4Role {
  private readonly apiUrl = `${environment.apiBaseUrl}/r4Roles`;
  private readonly http = inject(HttpClient);

  getR4Roles(): Observable<R4RoleModel[]> {
    return this.http.get<R4RoleModel[]>(this.apiUrl);
  }

  updateRole(r4Role: R4RoleModel): Observable<R4RoleModel> {
    return this.http.put<R4RoleModel>(this.apiUrl + `/${r4Role.id}`, r4Role);
  }
}
