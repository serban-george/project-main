import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import {
  MaintenanceService,
  ActivitatePMB,
  EchipamentPMB
} from '../services/maintenance.service';

type SortKeyEch = 'denumire' | 'tipEchipament' | 'dataReceptie';

@Component({
  selector: 'app-maintenance',
  templateUrl: './maintenance.component.html',
  styleUrl: './maintenance.component.css',
  standalone: false
})
export class MaintenanceComponent implements OnInit {

  activeTab: string = 'echipamente';

  // ---- Optiuni dropdown-uri formular Echipament (necompletate inca) ----
  tipEchipamentOptions: string[] = [];
  sectieOptions: string[] = [];
  linieOptions: string[] = [];
  listaPieseOptions: string[] = [];
  autonomaOptions: string[] = ['NA', 'Zilnic', 'Saptamanal', 'Start fabricatie'];
  responsabilOptions: string[] = [];
  respCalibrOptions: string[] = [];
  respESDOptions: string[] = [];
  respELSOptions: string[] = [];
  respBCKOptions: string[] = [];

  // ---- Definitii perioade Preventiva / Calibrare / Backup ----
  // value = cheia salvata in date; label = text normal afisat in dropdown; interval = la cate luni se repeta (null = NA)
  private periodDefs: { value: string; label: string; interval: number | null }[] = [
    { value: 'na', label: 'NA', interval: null },
    { value: 'lunar', label: 'Lunar', interval: 1 },
    { value: 'la_2_luni', label: 'La 2 luni', interval: 2 },
    { value: 'la_3_luni', label: 'La 3 luni', interval: 3 },
    { value: 'la_6_luni', label: 'La 6 luni', interval: 6 },
    { value: 'anual', label: 'Anual', interval: 12 }
  ];

  // ---- Stari UI tab Echipamente (search / sortare / CRUD) ----
  searchNumarEch: string = '';
  searchDenumireEch: string = '';
  searchTipEch: string = '';
  searchAutonomaEch: string = '';
  searchPreventivaLunaEch: string = '';
  searchCalibrareLunaEch: string = '';
  searchESDEch: string = '';
  searchELSEch: string = '';
  searchBackupLunaEch: string = '';
  sortKeyEch: SortKeyEch = 'denumire';
  sortAscEch: boolean = true;
  selectedIndexEch: number | null = null;

  showFormEch: boolean = false;
  isEditModeEch: boolean = false;
  formModelEch: EchipamentPMB = this.echipamentGol();
  editingIndexEch: number | null = null;

  // ---- Optiuni dropdown-uri ----
  tipuriInterventie: string[] = [
    'Accidentala',
    'AEM',
    'Ajustare parametrii',
    'Backup',
    'Cladiri',
    'Curatare_echip',
    'Electric',
    'Electrosecuritate',
    'ESD',
    'Imbunatatire',
    'Instalare Echipament',
    'Masuratoare',
    'Pneumatic',
    'Pornire_fabricatie',
    'Predictiva',
    'Prelucrare mecanica repere',
    'Preventiva',
    'Produs_nou',
    'Reglaj echipament',
    'Reglaj stanta',
    'Schimb_echip',
    'Schimb_produs',
    'Schimb_recipient',
    'Schimb_stanta'
  ];

  defEnuntateOptions: string[] = [];

  statusOptions: string[] = ['Finalizat', 'In lucru', 'Programat', 'Anulat'];

  filtruListareOptions: { value: string; label: string }[] = [
    { value: 'total', label: 'Total' },
    { value: 'anual', label: 'Anual' },
    { value: 'lunar', label: 'Lunar' },
    { value: 'zilnic', label: 'Zilnic' }
  ];

  // ---- Filtre curente ----
  filtre = {
    tipInterventie: '',
    defEnuntat: '',
    piese: '',
    loc: '',
    executant: '',
    status: '',
    activ: '',
    filtruListare: 'total'
  };

  // ---- Date reale (populate din backend) ----
  activitati: ActivitatePMB[] = [];
  echipamente: EchipamentPMB[] = [];

  // ---- Stari UI ----
  isLoadingActivitati: boolean = false;
  isLoadingEchipamente: boolean = false;
  isLoadingOptions: boolean = false;
  errorActivitati: string | null = null;
  errorEchipamente: string | null = null;

  private filterDebounce: any;

  constructor(
    private route: ActivatedRoute,
    private maintenanceService: MaintenanceService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.activeTab = params['tab'] || 'echipamente';
      this.loadDataForActiveTab();
    });

    this.loadFilterOptions();
  }

  setTab(tab: string) {
    this.activeTab = tab;
    this.loadDataForActiveTab();
  }

  private loadDataForActiveTab() {
    if (this.activeTab === 'activitati' && this.activitati.length === 0) {
      this.loadActivitati();
    }
    if (this.activeTab === 'echipamente' && this.echipamente.length === 0) {
      this.loadEchipamente();
    }
  }

  loadFilterOptions() {
    // tipuriInterventie e acum lista fixa de mai sus, nu mai vine din backend

    this.isLoadingOptions = true;
    this.maintenanceService.getDefEnuntateOptions().subscribe({
      next: (data) => {
        this.defEnuntateOptions = data;
        this.isLoadingOptions = false;
      },
      error: (err) => {
        console.error('Eroare la încărcarea categoriilor de defect:', err);
        this.isLoadingOptions = false;
      }
    });
  }

  loadActivitati() {
    this.isLoadingActivitati = true;
    this.errorActivitati = null;

    this.maintenanceService.getActivitati(this.filtre)
      .pipe(finalize(() => this.isLoadingActivitati = false))
      .subscribe({
        next: (data) => this.activitati = data,
        error: (err) => {
          console.error('Eroare la încărcarea activităților:', err);
          this.errorActivitati = 'Nu s-au putut încărca activitățile. Verifică conexiunea la server.';
        }
      });
  }

  loadEchipamente() {
    this.isLoadingEchipamente = true;
    this.errorEchipamente = null;

    this.maintenanceService.getEchipamente()
      .pipe(finalize(() => this.isLoadingEchipamente = false))
      .subscribe({
        next: (data) => this.echipamente = data,
        error: (err) => {
          console.error('Eroare la încărcarea echipamentelor:', err);
          this.errorEchipamente = 'Nu s-au putut încărca echipamentele. Verifică conexiunea la server.';
        }
      });
  }

  // =========================================================
  // ---- ECHIPAMENTE — search / sortare / CRUD ----
  // =========================================================

  private todayISO(): string {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  private echipamentGol(): EchipamentPMB {
    return {
      id: 0,
      numar: '',
      denumire: '',
      tipEchipament: '',
      sectie: '',
      linie: '',
      listaOper: '',
      listaPiese: '',
      dataReceptie: this.todayISO(),
      ipAddr: '',
      autonoma: 'NA',
      preventiva: 'na',
      calibrare: 'na',
      controlESD: '',
      electrosecuritate: '',
      backup: 'na',
      executant: '',
      responsabil: '',
      respCalibr: '',
      respESD: '',
      respELS: '',
      respBCK: '',
      activ: true
    };
  }

  // ---- verificare NA pentru campurile text libere (ESD / ELS) ----
  isNA(value: string): boolean {
    return (value || '').trim().toUpperCase() === 'NA';
  }

  // ---- verificare NA pentru campurile dropdown de perioada (Preventiva / Calibrare / Backup) ----
  isPeriodNA(value: string): boolean {
    return value === 'na';
  }

  // ---- luna (1-12) extrasa dintr-o Data de receptie oarecare ----
  // parsare manuala (fara new Date(...)) ca sa evitam decalaje de fus orar
  private monthFromDate(dataReceptie: string): number {
    if (dataReceptie) {
      const parti = dataReceptie.split('-');
      const luna = parti.length === 3 ? parseInt(parti[1], 10) : NaN;
      if (!isNaN(luna) && luna >= 1 && luna <= 12) return luna;
    }
    return new Date().getMonth() + 1;
  }

  // ---- luna extrasa din Data de receptie a echipamentului curent din formularul deschis ----
  private getAddedMonth(): number {
    return this.monthFromDate(this.formModelEch?.dataReceptie);
  }

  // ---- lunile de mentenanta pt un interval, calculat ca ciclu recurent pe tot anul ----
  // (nu se opreste la finalul anului calendaristic — echipamentul ramane in uz pe termen lung,
  // deci ciclul se repeta an de an, inclusiv cu luni "inainte" de luna adaugarii)
  private computeMonthsList(addedMonth: number, interval: number): number[] {
    const rezultat: number[] = [];
    for (let luna = 1; luna <= 12; luna++) {
      const diff = ((luna - addedMonth) % interval + interval) % interval;
      if (diff === 0) rezultat.push(luna);
    }
    return rezultat;
  }

  // ---- lunile de mentenanta pt un echipament oarecare + un camp de perioada (preventiva/calibrare/backup) ----
  private getMonthsForPeriod(dataReceptie: string, periodValue: string): number[] {
    const def = this.periodDefs.find(p => p.value === periodValue);
    if (!def || def.interval === null) return [];
    return this.computeMonthsList(this.monthFromDate(dataReceptie), def.interval);
  }

  // ---- optiunile pt dropdown-urile Preventiva / Calibrare / Backup (text normal, ca la selectare sa fie clar ce alegi) ----
  get periodOptions(): { value: string; label: string }[] {
    return this.periodDefs.map(p => ({ value: p.value, label: p.label }));
  }

  // ---- lunile calculate, afisate SUB dropdown dupa ce alegi o perioada (in formular) ----
  getPeriodMonths(value: string): string {
    const def = this.periodDefs.find(p => p.value === value);
    if (!def || def.interval === null) return 'NA';
    return this.computeMonthsList(this.getAddedMonth(), def.interval).join(',');
  }

  // ---- text afisat in lista pt Preventiva / Calibrare / Backup ale unui echipament ----
  getPeriodDisplay(item: EchipamentPMB, value: string): string {
    if (value === 'na' || !value) return 'NA';
    const luni = this.getMonthsForPeriod(item.dataReceptie, value);
    return luni.length ? luni.join(',') : 'NA';
  }

  // ---- actualizeaza automat campul Responsabil aferent Autonoma (needitabil) ----
  updateExecutantForAutonoma() {
    const val = (this.formModelEch.autonoma || '').trim().toUpperCase();
    this.formModelEch.executant = (val && val !== 'NA') ? 'Operator' : '';
  }

  get echipamenteFiltrate(): EchipamentPMB[] {
    const termNumar = this.searchNumarEch.trim().toLowerCase();
    const termDenumire = this.searchDenumireEch.trim().toLowerCase();
    const termTip = this.searchTipEch.trim().toLowerCase();
    const termESD = this.searchESDEch.trim().toLowerCase();
    const termELS = this.searchELSEch.trim().toLowerCase();

    const lunaPreventiva = parseInt(this.searchPreventivaLunaEch, 10);
    const lunaCalibrare = parseInt(this.searchCalibrareLunaEch, 10);
    const lunaBackup = parseInt(this.searchBackupLunaEch, 10);

    let lista = this.echipamente.filter(e => {
      if (!(e.numar || '').toLowerCase().includes(termNumar)) return false;
      if (!e.denumire.toLowerCase().includes(termDenumire)) return false;
      if (!e.tipEchipament.toLowerCase().includes(termTip)) return false;
      if (this.searchAutonomaEch && e.autonoma !== this.searchAutonomaEch) return false;
      if (!(e.controlESD || '').toLowerCase().includes(termESD)) return false;
      if (!(e.electrosecuritate || '').toLowerCase().includes(termELS)) return false;

      if (this.searchPreventivaLunaEch && !isNaN(lunaPreventiva)) {
        if (!this.getMonthsForPeriod(e.dataReceptie, e.preventiva).includes(lunaPreventiva)) return false;
      }
      if (this.searchCalibrareLunaEch && !isNaN(lunaCalibrare)) {
        if (!this.getMonthsForPeriod(e.dataReceptie, e.calibrare).includes(lunaCalibrare)) return false;
      }
      if (this.searchBackupLunaEch && !isNaN(lunaBackup)) {
        if (!this.getMonthsForPeriod(e.dataReceptie, e.backup).includes(lunaBackup)) return false;
      }

      return true;
    });

    lista.sort((a, b) => {
      const va = (a[this.sortKeyEch] || '').toLowerCase();
      const vb = (b[this.sortKeyEch] || '').toLowerCase();
      if (va < vb) return this.sortAscEch ? -1 : 1;
      if (va > vb) return this.sortAscEch ? 1 : -1;
      return 0;
    });

    return lista;
  }

  setSortEch(key: SortKeyEch) {
    if (this.sortKeyEch === key) {
      this.sortAscEch = !this.sortAscEch;
    } else {
      this.sortKeyEch = key;
      this.sortAscEch = true;
    }
  }

  selectRowEch(index: number) {
    this.selectedIndexEch = index;
  }

  openAddFormEch() {
    this.isEditModeEch = false;
    this.formModelEch = this.echipamentGol();
    this.editingIndexEch = null;
    this.showFormEch = true;
  }

  openEditFormEch(item: EchipamentPMB, index: number) {
    this.isEditModeEch = true;
    this.formModelEch = { ...item };
    this.editingIndexEch = index;
    this.updateExecutantForAutonoma();
    this.showFormEch = true;
  }

  closeFormEch() {
    this.showFormEch = false;
  }

  saveFormEch() {
    if (!this.formModelEch.denumire.trim() || !this.formModelEch.tipEchipament.trim()) {
      return;
    }

    const payload: Partial<EchipamentPMB> = {
      numar: this.formModelEch.numar,
      denumire: this.formModelEch.denumire,
      tipEchipament: this.formModelEch.tipEchipament,
      sectie: this.formModelEch.sectie,
      linie: this.formModelEch.linie,
      listaOper: this.formModelEch.listaOper,
      listaPiese: this.formModelEch.listaPiese,
      dataReceptie: this.formModelEch.dataReceptie,
      ipAddr: this.formModelEch.ipAddr,
      autonoma: this.formModelEch.autonoma,
      preventiva: this.formModelEch.preventiva,
      calibrare: this.formModelEch.calibrare,
      controlESD: this.formModelEch.controlESD,
      electrosecuritate: this.formModelEch.electrosecuritate,
      backup: this.formModelEch.backup,
      executant: this.formModelEch.executant,
      responsabil: this.formModelEch.responsabil,
      respCalibr: this.formModelEch.respCalibr,
      respESD: this.formModelEch.respESD,
      respELS: this.formModelEch.respELS,
      respBCK: this.formModelEch.respBCK,
      activ: this.formModelEch.activ
    };

    if (this.isEditModeEch && this.editingIndexEch !== null) {
      const id = this.echipamente[this.editingIndexEch].id;
      this.maintenanceService.updateEchipament(id, payload).subscribe({
        next: (updated) => {
          this.echipamente[this.editingIndexEch as number] = updated;
          this.closeFormEch();
        },
        error: (err) => {
          console.error('Eroare la actualizarea echipamentului:', err);
          alert('Eroare la salvare. Verifică datele și încearcă din nou.');
        }
      });
    } else {
      this.maintenanceService.createEchipament(payload).subscribe({
        next: (created) => {
          this.echipamente.push(created);
          this.closeFormEch();
        },
        error: (err) => {
          console.error('Eroare la crearea echipamentului:', err);
          alert('Eroare la adăugare. Verifică datele și încearcă din nou.');
        }
      });
    }
  }

  deleteItemEch(item: EchipamentPMB, index: number) {
    if (!confirm('Sigur ștergi acest echipament?')) return;

    this.maintenanceService.deleteEchipament(item.id).subscribe({
      next: () => {
        this.echipamente.splice(index, 1);
        if (this.selectedIndexEch === index) this.selectedIndexEch = null;
      },
      error: (err) => {
        console.error('Eroare la ștergerea echipamentului:', err);
        alert('Eroare la ștergere.');
      }
    });
  }

  listeazaEch() { window.print(); }
  salveazaEch() { console.log('Salvare echipamente:', this.echipamente); }

  onFiltreChanged() {
    clearTimeout(this.filterDebounce);
    this.filterDebounce = setTimeout(() => {
      this.loadActivitati();
    }, 400);
  }

  resetFiltre() {
    this.filtre = {
      tipInterventie: '',
      defEnuntat: '',
      piese: '',
      loc: '',
      executant: '',
      status: '',
      activ: '',
      filtruListare: 'total'
    };
    this.loadActivitati();
  }

  statusClass(status: string): string {
    switch (status) {
      case 'Finalizat': return 'badge badge-success';
      case 'In lucru': return 'badge badge-warning';
      case 'Programat': return 'badge badge-info';
      case 'Anulat': return 'badge badge-danger';
      default: return 'badge';
    }
  }
}