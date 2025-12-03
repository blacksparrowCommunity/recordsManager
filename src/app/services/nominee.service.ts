import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';

export interface Nominee {
  id?: string;
  _id?: string; 
  nominationId?: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  mobile: string;
  nominationDate: string | Date;
  status?: string;
}

@Injectable({
  providedIn: 'root',
})
export class NomineeService {
  private base = 'http://localhost:4000/api/nominees';
  private list$ = new BehaviorSubject<Nominee[]>([]);
  public listObservable$ = this.list$.asObservable();

  constructor(private http: HttpClient) { }

  loadAll(page = 1, limit = 1000) {
    return this.http.get<any>(`${this.base}?page=${page}&limit=${limit}`)
      .pipe(tap(resp => {
        const rows = resp.rows.map((r: any) => ({
          id: (r._id || r.id || r._Id) ? String(r._id ?? r.id ?? r._Id) : undefined,
          nominationId: r.nominationId,
          firstName: r.firstName,
          lastName: r.lastName,
          fullName: r.fullName,
          mobile: r.mobile,
          nominationDate: r.nominationDate,
          status: r.status
        }));
        this.list$.next(rows);
      }));
  }

  create(payload: Partial<Nominee>) {
  // Wait for server to respond and then add to BehaviorSubject using returned document
  return this.http.post<Nominee>(this.base, payload).pipe(
    tap(newItem => {
      // newItem should contain _id and nominationId from backend
      const cur = this.list$.value.slice();

      const added = {
        id: newItem._id ? String(newItem._id) : (newItem.id ? String(newItem.id) : undefined),
        _id: newItem._id ? String(newItem._id) : undefined,
        nominationId: newItem.nominationId ?? undefined,
        firstName: newItem.firstName,
        lastName: newItem.lastName,
        fullName: newItem.fullName ?? `${newItem.firstName} ${newItem.lastName}`,
        mobile: newItem.mobile,
        nominationDate: newItem.nominationDate,
        status: newItem.status ?? 'Active'
      };

      // Insert at top
      cur.unshift(added);
      this.list$.next(cur);
    })
  );
}


  update(id: string, payload: Partial<Nominee>) {
  return this.http.put<Nominee>(`${this.base}/${id}`, payload).pipe(
    tap(updated => {

      // Safety: ensure id is available
      const newId = updated._id ? String(updated._id) : (updated.id ? String(updated.id) : id);

      const cur = this.list$.value.slice();
      const idx = cur.findIndex(x => x.id === id);

      if (idx !== -1) {
        cur[idx] = {
          id: newId,
          nominationId: updated.nominationId ?? cur[idx].nominationId,
          firstName: updated.firstName,
          lastName: updated.lastName,
          fullName: `${updated.firstName} ${updated.lastName}`,
          mobile: updated.mobile,
          nominationDate: updated.nominationDate,
          status: updated.status ?? cur[idx].status
        };
      }

      this.list$.next(cur);
    })
  );
}



  delete(id: string) {
    return this.http.delete(`${this.base}/${id}?deletedBy=admin`).pipe(
      tap(() => {
        const cur = this.list$.value.filter(x => x.id !== id);
        this.list$.next(cur);
      })
    );
  }


  getDeleted(page = 1, limit = 5) {
    return this.http.get<any>(`${this.base}/deleted/list?page=${page}&limit=${limit}`);
  }

  exportExcel() {
    // returns blob; frontend will download it
    return this.http.get(`${this.base}/export`, { responseType: 'blob' });
  }
}
