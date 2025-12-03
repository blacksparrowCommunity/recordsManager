import { Component, OnInit } from '@angular/core';
import { Auth } from '../../services/auth';
import { Nominee, NomineeService } from '../../services/nominee.service';

@Component({
  selector: 'app-admin-screen',
  standalone: false,
  templateUrl: './admin-screen.html',
  styleUrl: './admin-screen.css',
})
export class AdminScreen implements OnInit {
  Math = Math;
username = '';
 nominees: Nominee[] = [];
  loading = false;
  
   // modal state
  showAddEdit = false;
  isEdit = false;
  editingItem: any = null;
  form: any = { firstName: '', lastName: '', mobile: '', nominationDate: '' };

   // deleted modal
  showDeletedModal = false;
  deletedRows: any[] = [];
  deletedPage = 1;
  deletedTotal = 0;
  deletedLimit = 5;

  constructor(private auth: Auth, private svc: NomineeService) {
    const dec = this.auth.getDecodedToken();
    this.username = dec?.username || '';
  }
  ngOnInit(): void {
    this.load();
    this.svc.listObservable$.subscribe(list => this.nominees = list);
  }

  logout() { this.auth.logout(); }

  load() {
    this.loading = true;
    this.svc.loadAll().subscribe({ next: () => this.loading = false, error: () => this.loading = false });
  }

  openAdd() {
    this.isEdit = false;
    this.editingItem = null;
    this.form = { firstName: '', lastName: '', mobile: '', nominationDate: new Date().toISOString().substring(0,10) };
    this.showAddEdit = true;
  }

 openEdit(item: any) {
  // ensure we always have a usable id on the item
  if (!item.id && item._id) item.id = String(item._id);
if (!item.id && item.originalId) item.id = String(item.originalId);

if (!item.id) {
  console.error('openEdit: still missing id', item);
  alert('Internal error: ID missing for this record.');
  return;
}

  this.isEdit = true;
  this.editingItem = item;
  this.form = {
    firstName: item.firstName,
    lastName: item.lastName,
    mobile: item.mobile,
    nominationDate: item.nominationDate ? (new Date(item.nominationDate).toISOString().substring(0,10)) : ''
  };
  this.showAddEdit = true;
}
  
 submitForm() {
  if (!this.form.firstName || !this.form.lastName || !this.form.mobile || !this.form.nominationDate) {
    alert('Please fill all fields');
    return;
  }

  if (this.isEdit) {
    const id = this.editingItem?.id;
    if (!id) {
      console.error('submitForm: missing id for edit, editingItem=', this.editingItem);
      alert('Update failed: missing id for edit (see console).');
      return;
    }
    console.log('Updating id=', id, 'payload=', this.form);
    this.svc.update(id, this.form).subscribe({
      next: () => { this.showAddEdit = false; },
      error: err => alert('Update failed: ' + (err?.error?.message || err.message))
    });
  } else {
    this.svc.create(this.form).subscribe({
      next: () => { this.showAddEdit = false; },
      error: err => alert('Create failed: ' + (err?.error?.message || err.message))
    });
  }
}
    confirmDelete(item: any) {
    if (!confirm(`Delete ${item.fullName}?`)) return;
    this.svc.delete(item.id).subscribe({
      next: () => { /* list auto-updated via service tap */ },
      error: err => alert('Delete failed: ' + (err?.error?.message || err.message))
    });
  }
  
  openDeletedModal() {
    this.deletedPage = 1;
    this.fetchDeleted();
    this.showDeletedModal = true;
  }

   fetchDeleted() {
    this.svc.getDeleted(this.deletedPage, this.deletedLimit).subscribe({
      next: (resp: any) => {
        this.deletedRows = resp.rows;
        this.deletedTotal = resp.total;
      },
      error: err => alert('Failed to fetch deleted: ' + (err?.error?.message || err.message))
    });
  }

   deletedPageChange(next: number) {
    this.deletedPage = next;
    this.fetchDeleted();
  }
downloadExcel() {
    this.svc.exportExcel().subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nominees.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
    }, err => alert('Export failed: ' + (err?.error?.message || err.message)));
  }

   closeAddEdit() { this.showAddEdit = false; }
  closeDeletedModal() { this.showDeletedModal = false; }
}
