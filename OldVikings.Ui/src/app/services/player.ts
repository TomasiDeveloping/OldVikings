import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { MvpPlayerModel } from '../models/mvpPlayer.model';
import { Observable } from 'rxjs';

@Service()
export class PlayerService {

  private readonly _serviceUrl: string = environment.playerManagerApiUrl + '/Players/Mvp';
  private readonly _httpClient: HttpClient = inject(HttpClient);


  getMvpPlayers(playerType: string): Observable<MvpPlayerModel[]> {
    const headers = new HttpHeaders(
      {'X-Api-Key': environment.apiKey}
    );
    let params = new HttpParams();
    params = params.append('allianceId', environment.allianceId);
    params = params.append('playerType', playerType);
    return this._httpClient.get<MvpPlayerModel[]>(this._serviceUrl, {params: params, headers: headers});
  }
}
