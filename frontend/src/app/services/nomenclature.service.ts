import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type NivelAcces = 'Admin' | 'Editare' | 'Vizualizare';

export interface UtilizatorPMB {
  id?: number;
  marca: string;
  nume: string;
  functie: string;
  grup: string;
  acces: boolean;
  user: string;
  nivelAcces: NivelAcces;
  activ: boolean;
  dataActiv: string;
}

export interface GrupMunca {
  grup: string;
  membri: string[]; // doar username-uri, nu nume complete
}

@Injectable({ providedIn: 'root' })
export class NomenclatureService {

  private baseUrl = `${environment.apiUrlIP}/nomenclature`;

  constructor(private http: HttpClient) {}

  // ---------- UTILIZATORI PMB ----------
  getUtilizatoriPMB(): Observable<UtilizatorPMB[]> {
    return this.http.get<UtilizatorPMB[]>(`${this.baseUrl}/utilizatori_pmb`);
  }
  createUtilizatorPMB(u: Partial<UtilizatorPMB>): Observable<UtilizatorPMB> {
    return this.http.post<UtilizatorPMB>(`${this.baseUrl}/utilizatori_pmb`, u);
  }
  updateUtilizatorPMB(u: UtilizatorPMB): Observable<UtilizatorPMB> {
    return this.http.put<UtilizatorPMB>(`${this.baseUrl}/utilizatori_pmb`, u);
  }
  deleteUtilizatorPMB(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/utilizatori_pmb/${id}`);
  }
  toggleActivUtilizatorPMB(id: number): Observable<UtilizatorPMB> {
    return this.http.post<UtilizatorPMB>(`${this.baseUrl}/utilizatori_pmb/${id}/toggle_activ`, {});
  }

  // ---------- GRUPURI MUNCA ----------
  getGrupuriMunca(): Observable<GrupMunca[]> {
    return this.http.get<GrupMunca[]>(`${this.baseUrl}/grupuri_munca`);
  }
  createGrupMunca(nume: string): Observable<GrupMunca> {
    return this.http.post<GrupMunca>(`${this.baseUrl}/grupuri_munca`, { nume });
  }
}