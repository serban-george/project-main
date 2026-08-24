import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NomenclatureService, UtilizatorPMB, NivelAcces, GrupMunca } from '../services/nomenclature.service';

export interface TipEchipament {
  cod: string;
  denumire: string;
}

type SortKey = 'nr' | 'cod' | 'denumire';

export interface TipInterventie {
  denumire: string;
}

type SortKeyInterv = 'nr' | 'denumire';

export interface CategorieDefect {
  idCategorie: string;
  denumire: string;
}

type SortKeyCtg = 'nr' | 'idCategorie' | 'denumire';

type SortKeyUtil = 'marca' | 'nume' | 'functie' | 'grup' | 'user' | 'nivelAcces' | 'activ' | 'dataActiv';

export interface OperatieLogistica {
  cod: string;
  denumireRO: string;
  denumireDE: string;
}

type SortKeyOp = 'nr' | 'cod' | 'denumireRO' | 'denumireDE';

type SortKeyGrup = 'nr' | 'grup' | 'membri';

@Component({
  selector: 'app-nomenclature',
  templateUrl: './nomenclature.component.html',
  styleUrl: './nomenclature.component.css',
  standalone: false
})
export class NomenclatureComponent implements OnInit {

  activeTab: string = 'tip_echipament';

  tabs = [
    { key: 'tip_echipament', label: 'Tip Echipament' },
    { key: 'utilizatori_pmb', label: 'Utilizatori PMB' },
    { key: 'tip_interventie', label: 'Tip Intervenție' },
    { key: 'categorie_defect', label: 'Categorie Defect' },
    { key: 'piese_schimb', label: 'Piese de Schimb' },
    { key: 'operatii', label: 'Operații' },
    { key: 'grupuri', label: 'Grupuri' }
  ];

  // ---- Date Tip Echipament ----
  tipuriEchipament: TipEchipament[] = [
    { cod: 'C', denumire: 'Cabina' },
    { cod: 'D', denumire: 'Dispozitiv' },
    { cod: 'E', denumire: 'Echipament' },
    { cod: 'ELS', denumire: 'Electro securitate' },
    { cod: 'ESD', denumire: 'ESD punct de măsurare' },
  ];

  searchText: string = '';

  sortKey: SortKey = 'cod';
  sortAsc: boolean = true;

  selectedIndex: number | null = null;

  showForm: boolean = false;
  isEditMode: boolean = false;
  formModel: TipEchipament = { cod: '', denumire: '' };
  editingIndex: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private nomenclatureService: NomenclatureService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.activeTab = params['tab'] || 'tip_echipament';
    });
    this.loadUtilizatoriPMB();
    this.loadGrupuriMunca();
  }

  setTab(tab: string) {
    this.activeTab = tab;
  }

  get tipuriFiltrate(): TipEchipament[] {
    const term = this.searchText.trim().toLowerCase();
    let lista = !term
      ? [...this.tipuriEchipament]
      : this.tipuriEchipament.filter(t =>
          t.cod.toLowerCase().includes(term) || t.denumire.toLowerCase().includes(term)
        );

    lista.sort((a, b) => {
      const va = a[this.sortKey as 'cod' | 'denumire'].toLowerCase();
      const vb = b[this.sortKey as 'cod' | 'denumire'].toLowerCase();

      if (va < vb) return this.sortAsc ? -1 : 1;
      if (va > vb) return this.sortAsc ? 1 : -1;
      return 0;
    });

    return lista;
  }

  setSort(key: SortKey) {
    if (this.sortKey === key) {
      this.sortAsc = !this.sortAsc;
    } else {
      this.sortKey = key;
      this.sortAsc = true;
    }
  }

  selectRow(index: number) {
    this.selectedIndex = index;
  }

  openAddForm() {
    this.isEditMode = false;
    this.formModel = { cod: '', denumire: '' };
    this.editingIndex = null;
    this.showForm = true;
  }

  openEditForm(item: TipEchipament, index: number) {
    this.isEditMode = true;
    this.formModel = { ...item };
    this.editingIndex = index;
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
  }

  saveForm() {
    if (!this.formModel.cod.trim() || !this.formModel.denumire.trim()) {
      return;
    }

    if (this.isEditMode && this.editingIndex !== null) {
      this.tipuriEchipament[this.editingIndex] = { ...this.formModel };
    } else {
      this.tipuriEchipament.push({ ...this.formModel });
    }

    this.closeForm();
  }

  deleteItem(index: number) {
    this.tipuriEchipament.splice(index, 1);
    if (this.selectedIndex === index) this.selectedIndex = null;
  }

  listeaza() { window.print(); }
  salveaza() { console.log('Salvare tipuri echipament:', this.tipuriEchipament); }

  // =========================================================
  // ---- TIP INTERVENTIE ----
  // =========================================================

  tipuriInterventie: TipInterventie[] = [
    { denumire: 'Accidentala' },
    { denumire: 'AEM' },
    { denumire: 'Ajustare parametrii' },
    { denumire: 'Backup' },
    { denumire: 'Cladiri' },
    { denumire: 'Curatare_echip' },
    { denumire: 'Electric' },
    { denumire: 'Electrosecuritate' },
    { denumire: 'ESD' },
    { denumire: 'Imbunatatire' },
    { denumire: 'Instalare Echipament' },
    { denumire: 'Masuratoare' },
    { denumire: 'Pneumatic' },
    { denumire: 'Pornire_fabricatie' },
    { denumire: 'Predictiva' },
    { denumire: 'Prelucrare mecanica repere' },
    { denumire: 'Preventiva' },
    { denumire: 'Produs_nou' },
    { denumire: 'Reglaj echipament' },
    { denumire: 'Reglaj stanta' },
    { denumire: 'Schimb_echip' },
    { denumire: 'Schimb_produs' },
    { denumire: 'Schimb_recipient' },
    { denumire: 'Schimb_stanta' },
  ];

  searchTextInterv: string = '';
  sortKeyInterv: SortKeyInterv = 'denumire';
  sortAscInterv: boolean = true;
  selectedIndexInterv: number | null = null;
  showFormInterv: boolean = false;
  isEditModeInterv: boolean = false;
  formModelInterv: TipInterventie = { denumire: '' };
  editingIndexInterv: number | null = null;

  get tipuriInterventieFiltrate(): TipInterventie[] {
    const term = this.searchTextInterv.trim().toLowerCase();
    let lista = !term
      ? [...this.tipuriInterventie]
      : this.tipuriInterventie.filter(t => t.denumire.toLowerCase().includes(term));

    lista.sort((a, b) => {
      const va = a.denumire.toLowerCase();
      const vb = b.denumire.toLowerCase();
      if (va < vb) return this.sortAscInterv ? -1 : 1;
      if (va > vb) return this.sortAscInterv ? 1 : -1;
      return 0;
    });
    return lista;
  }

  setSortInterv(key: SortKeyInterv) {
    if (this.sortKeyInterv === key) { this.sortAscInterv = !this.sortAscInterv; } 
    else { this.sortKeyInterv = key; this.sortAscInterv = true; }
  }

  selectRowInterv(index: number) { this.selectedIndexInterv = index; }
  openAddFormInterv() { this.isEditModeInterv = false; this.formModelInterv = { denumire: '' }; this.editingIndexInterv = null; this.showFormInterv = true; }
  openEditFormInterv(item: TipInterventie, index: number) { this.isEditModeInterv = true; this.formModelInterv = { ...item }; this.editingIndexInterv = index; this.showFormInterv = true; }
  closeFormInterv() { this.showFormInterv = false; }
  
  saveFormInterv() {
    if (!this.formModelInterv.denumire.trim()) return;
    if (this.isEditModeInterv && this.editingIndexInterv !== null) { this.tipuriInterventie[this.editingIndexInterv] = { ...this.formModelInterv }; } 
    else { this.tipuriInterventie.push({ ...this.formModelInterv }); }
    this.closeFormInterv();
  }

  deleteItemInterv(index: number) { this.tipuriInterventie.splice(index, 1); if (this.selectedIndexInterv === index) this.selectedIndexInterv = null; }
  listeazaInterv() { window.print(); }
  salveazaInterv() { console.log('Salvare tipuri intervenție:', this.tipuriInterventie); }

  // =========================================================
  // ---- PMB CATEGORII (Categorie Defect) ----
  // =========================================================

  categoriiDefect: CategorieDefect[] = [
    { idCategorie: '001', denumire: 'Defect electronic' },
    { idCategorie: '002', denumire: 'Defect mecanic' },
    { idCategorie: '003', denumire: 'Defect electric' },
    { idCategorie: '004', denumire: 'Defect de produs' },
    { idCategorie: '005', denumire: 'Eroare operator' },
    { idCategorie: '006', denumire: 'Calibrare echipament' },
    { idCategorie: '007', denumire: 'Mentenanta preventiva' },
    { idCategorie: '008', denumire: 'Defect software' },
    { idCategorie: '009', denumire: 'Alte defecte' },
    { idCategorie: '010', denumire: 'Schimbare echipament' },
    { idCategorie: '011', denumire: 'Implementare produs nou' },
    { idCategorie: '012', denumire: 'Imbunatatire' },
    { idCategorie: '013', denumire: 'Prelucrare mecanica reper' },
    { idCategorie: '014', denumire: 'Produs nou' },
    { idCategorie: '015', denumire: 'Backup' },
  ];

  searchTextCtg: string = '';
  sortKeyCtg: SortKeyCtg = 'idCategorie';
  sortAscCtg: boolean = true;
  selectedIndexCtg: number | null = null;
  showFormCtg: boolean = false;
  isEditModeCtg: boolean = false;
  formModelCtg: CategorieDefect = { idCategorie: '', denumire: '' };
  editingIndexCtg: number | null = null;

  get categoriiFiltrate(): CategorieDefect[] {
    const term = this.searchTextCtg.trim().toLowerCase();
    let lista = !term
      ? [...this.categoriiDefect]
      : this.categoriiDefect.filter(c => c.idCategorie.toLowerCase().includes(term) || c.denumire.toLowerCase().includes(term));

    lista.sort((a, b) => {
      const va = a[this.sortKeyCtg as 'idCategorie' | 'denumire'].toLowerCase();
      const vb = b[this.sortKeyCtg as 'idCategorie' | 'denumire'].toLowerCase();
      if (va < vb) return this.sortAscCtg ? -1 : 1;
      if (va > vb) return this.sortAscCtg ? 1 : -1;
      return 0;
    });
    return lista;
  }

  setSortCtg(key: SortKeyCtg) {
    if (this.sortKeyCtg === key) { this.sortAscCtg = !this.sortAscCtg; } 
    else { this.sortKeyCtg = key; this.sortAscCtg = true; }
  }

  selectRowCtg(index: number) { this.selectedIndexCtg = index; }
  openAddFormCtg() { this.isEditModeCtg = false; this.formModelCtg = { idCategorie: '', denumire: '' }; this.editingIndexCtg = null; this.showFormCtg = true; }
  openEditFormCtg(item: CategorieDefect, index: number) { this.isEditModeCtg = true; this.formModelCtg = { ...item }; this.editingIndexCtg = index; this.showFormCtg = true; }
  closeFormCtg() { this.showFormCtg = false; }
  
  saveFormCtg() {
    if (!this.formModelCtg.idCategorie.trim() || !this.formModelCtg.denumire.trim()) return;
    if (this.isEditModeCtg && this.editingIndexCtg !== null) { this.categoriiDefect[this.editingIndexCtg] = { ...this.formModelCtg }; } 
    else { this.categoriiDefect.push({ ...this.formModelCtg }); }
    this.closeFormCtg();
  }

  deleteItemCtg(index: number) { this.categoriiDefect.splice(index, 1); if (this.selectedIndexCtg === index) this.selectedIndexCtg = null; }
  listeazaCtg() { window.print(); }
  salveazaCtg() { console.log('Salvare categorii defect:', this.categoriiDefect); }

  // =========================================================
  // ---- UTILIZATORI PMB (conectat la backend) ----
  // =========================================================

  isAdmin: boolean = true;

  utilizatoriPMB: UtilizatorPMB[] = [];
  isLoadingUtilizatori: boolean = false;

  filtruMarca: string = '';
  filtruNume: string = '';
  filtruFunctie: string = '';
  filtruGrup: string = '';
  filtruUser: string = '';
  filtruAccesPmb: boolean = false;
  arataInactivi: boolean = false;

  sortKeyUtil: SortKeyUtil = 'nume';
  sortAscUtil: boolean = true;
  selectedIndexUtil: number | null = null;
  showFormUtil: boolean = false;
  isEditModeUtil: boolean = false;
  formModelUtil: UtilizatorPMB = this.utilizatorGol();
  nivelAccesOptions: NivelAcces[] = ['Admin', 'Editare', 'Vizualizare'];

  private utilizatorGol(): UtilizatorPMB {
    return {
      marca: '', nume: '', functie: '', grup: '', acces: true,
      user: '', nivelAcces: 'Vizualizare', activ: true,
      dataActiv: new Date().toISOString().slice(0, 10)
    };
  }

  loadUtilizatoriPMB() {
    this.isLoadingUtilizatori = true;
    this.nomenclatureService.getUtilizatoriPMB().subscribe({
      next: data => { this.utilizatoriPMB = data; this.isLoadingUtilizatori = false; },
      error: err => { console.error(err); this.isLoadingUtilizatori = false; }
    });
  }

  get utilizatoriFiltrati(): UtilizatorPMB[] {
    const marca = this.filtruMarca.trim().toLowerCase();
    const nume = this.filtruNume.trim().toLowerCase();
    const functie = this.filtruFunctie.trim().toLowerCase();
    const grup = this.filtruGrup.trim().toLowerCase();
    const user = this.filtruUser.trim().toLowerCase();

    let lista = this.utilizatoriPMB.filter(u => {
      if (!this.arataInactivi && !u.activ) return false;
      if (marca && !u.marca.toLowerCase().includes(marca)) return false;
      if (nume && !u.nume.toLowerCase().includes(nume)) return false;
      if (functie && !u.functie.toLowerCase().includes(functie)) return false;
      if (grup && !(u.grup || '').toLowerCase().includes(grup)) return false;
      if (user && !u.user.toLowerCase().includes(user)) return false;
      if (this.filtruAccesPmb && !u.acces) return false;
      return true;
    });

    lista.sort((a, b) => {
      let va: any = this.sortKeyUtil === 'acces' as any || this.sortKeyUtil === 'activ' ? (a[this.sortKeyUtil] ? 1 : 0) : a[this.sortKeyUtil];
      let vb: any = this.sortKeyUtil === 'acces' as any || this.sortKeyUtil === 'activ' ? (b[this.sortKeyUtil] ? 1 : 0) : b[this.sortKeyUtil];
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      if (va < vb) return this.sortAscUtil ? -1 : 1;
      if (va > vb) return this.sortAscUtil ? 1 : -1;
      return 0;
    });

    return lista;
  }

  setSortUtil(key: SortKeyUtil) {
    if (this.sortKeyUtil === key) { this.sortAscUtil = !this.sortAscUtil; } 
    else { this.sortKeyUtil = key; this.sortAscUtil = true; }
  }

  selectRowUtil(index: number) { this.selectedIndexUtil = index; }
  openAddFormUtil() { if (!this.isAdmin) return; this.isEditModeUtil = false; this.formModelUtil = this.utilizatorGol(); this.showFormUtil = true; }
  openEditFormUtil(item: UtilizatorPMB, index: number) { this.isEditModeUtil = true; this.formModelUtil = { ...item }; this.selectedIndexUtil = index; this.showFormUtil = true; }
  closeFormUtil() { this.showFormUtil = false; }

  saveFormUtil() {
    if (!this.formModelUtil.nume.trim() || !this.formModelUtil.user.trim()) return;

    const onDone = () => {
      this.loadUtilizatoriPMB();
      this.loadGrupuriMunca(); // grupul se poate schimba -> grupurile trebuie recalculate
      this.closeFormUtil();
    };
    const onError = (err: any) => { console.error(err); alert('Eroare la salvare. Verifică datele și încearcă din nou.'); };

    if (this.isEditModeUtil && this.formModelUtil.id) {
      this.nomenclatureService.updateUtilizatorPMB(this.formModelUtil).subscribe({ next: onDone, error: onError });
    } else {
      if (!this.isAdmin) return;
      this.nomenclatureService.createUtilizatorPMB(this.formModelUtil).subscribe({ next: onDone, error: onError });
    }
  }

  deleteUtilizator(item: UtilizatorPMB) {
    if (!this.isAdmin || !item.id) return;
    if (!confirm('Sigur ștergi acest utilizator?')) return;
    this.nomenclatureService.deleteUtilizatorPMB(item.id).subscribe({
      next: () => { this.loadUtilizatoriPMB(); this.loadGrupuriMunca(); },
      error: err => { console.error(err); alert('Eroare la ștergere.'); }
    });
  }

  toggleActivUtilizator(item: UtilizatorPMB) {
    if (!this.isAdmin || !item.id) return;
    this.nomenclatureService.toggleActivUtilizatorPMB(item.id).subscribe({
      next: () => { this.loadUtilizatoriPMB(); this.loadGrupuriMunca(); },
      error: err => { console.error(err); alert('Eroare la actualizare.'); }
    });
  }

  listeazaUtil() { window.print(); }
  salveazaUtil() { console.log('Utilizatori PMB persistați automat la fiecare salvare/ștergere.'); }

  // =========================================================
  // ---- OPERAȚII (Nomenclator operații) ----
  // =========================================================

  operatii: OperatieLogistica[] = [
    { cod: '10010', denumireRO: 'Montaj', denumireDE: 'Montage' },
    { cod: '10020', denumireRO: 'Lipire manuala', denumireDE: 'Handlöten' },
    { cod: '10030', denumireRO: 'Insurubare', denumireDE: 'Verschrauben' },
    { cod: '10040', denumireRO: 'Siliconare', denumireDE: 'Silikonieren' },
    { cod: '10050', denumireRO: 'Incleiere cu robot', denumireDE: 'Kleben mit Roboter' },
    { cod: '10060', denumireRO: 'Sudura UV/US', denumireDE: 'Ultraschallschweissung/ UV Härtung' },
    { cod: '10070', denumireRO: 'Stemuire/ Nituire', denumireDE: 'Verstemmen/ Vernieten' },
    { cod: '10080', denumireRO: 'Sudura electrica', denumireDE: 'Schweissen' },
    { cod: '10090', denumireRO: 'Calibrare', denumireDE: 'Kalibrierung' },
    { cod: '10100', denumireRO: 'Control stand', denumireDE: 'Prufstandkontrolle' },
    { cod: '10110', denumireRO: 'Lasergrafiere', denumireDE: 'Lasergravieren' },
    { cod: '10120', denumireRO: 'Ambalare', denumireDE: 'Verpacken' },
    { cod: '10130', denumireRO: 'Preg. chimica suprafete', denumireDE: 'Oberflächenvorbereitung' },
    { cod: '10140', denumireRO: 'Turnare rasina', denumireDE: 'Harzvergiessen' },
    { cod: '10150', denumireRO: 'Inscriptionare electrochimica', denumireDE: 'Ätzen' },
    { cod: '10160', denumireRO: 'Programare LP', denumireDE: 'LP Programmierung' },
    { cod: '10170', denumireRO: 'Cositorire', denumireDE: 'Verzinnen' },
    { cod: '10180', denumireRO: 'Control functional', denumireDE: 'Funktionsprüfung' },
    { cod: '10190', denumireRO: 'Parafinare', denumireDE: 'Wachsanbringung' },
    { cod: '10200', denumireRO: 'Bobinaj', denumireDE: 'Wicklung' },
    { cod: '10210', denumireRO: 'Debitare Lp', denumireDE: 'Nutzen trennen' },
    { cod: '10220', denumireRO: 'Tratam. supraf. CORONA', denumireDE: 'Korona Oberflächenvorbehandlung' },
    { cod: '10230', denumireRO: 'Tratam. Termic CUPTOR', denumireDE: 'Thermische Behandlung' },
    { cod: '10240', denumireRO: 'Sertizare', denumireDE: 'Krimpen' },
    { cod: '10250', denumireRO: 'Infoliere la cald', denumireDE: 'Warmeinfoliierung' },
    { cod: '10260', denumireRO: 'Preformare', denumireDE: 'Verformung' },
    { cod: '10270', denumireRO: 'Imprimare ELTEX', denumireDE: 'ELTEX Bedruckung' },
    { cod: '10280', denumireRO: 'Imprimare MULTIPRINT', denumireDE: 'MULTIPRINT Bedruckung' },
    { cod: '10290', denumireRO: 'Imprimare ZEBRA/CAB600', denumireDE: 'ZEBRA/CAB600 Bedruckung' },
    { cod: '10300', denumireRO: 'Aplicare pasta lipit Printer SMD', denumireDE: 'SMD Lötpasteanbringung' },
    { cod: '10310', denumireRO: 'Plantare manuala', denumireDE: 'Handbestückung' },
    { cod: '10320', denumireRO: 'Plantare automata SMD', denumireDE: 'SMD Bestückung' },
    { cod: '10330', denumireRO: 'Lipire in val', denumireDE: 'Wellenlöten' },
    { cod: '10340', denumireRO: 'Rectificare', denumireDE: 'Nachlöten' },
    { cod: '10350', denumireRO: 'Control ICT', denumireDE: 'ICT Kontrolle' },
    { cod: '10360', denumireRO: 'Lacuire automata', denumireDE: 'Automatische lackierung' },
    { cod: '10370', denumireRO: 'Lacuire manuala', denumireDE: 'Handlackierung' },
    { cod: '10380', denumireRO: 'Reparatii', denumireDE: 'Reparaturen' },
    { cod: '10390', denumireRO: 'Sertizare/ Cablu plat', denumireDE: 'Flachkabel Krimpen' },
    { cod: '10400', denumireRO: 'Debitare Varnis', denumireDE: 'Varnish schneiden' },
    { cod: '10410', denumireRO: 'Debitare segmenti', denumireDE: 'Leitsegmente schneiden' },
    { cod: '10420', denumireRO: 'Fabr. Spirale', denumireDE: 'Spiralen fertigung' },
    { cod: '10430', denumireRO: 'Tampografiere', denumireDE: 'Tampon bedruckung' },
  ];

  searchTextOp: string = '';
  sortKeyOp: SortKeyOp = 'cod';
  sortAscOp: boolean = true;
  selectedIndexOp: number | null = null;
  showFormOp: boolean = false;
  isEditModeOp: boolean = false;
  formModelOp: OperatieLogistica = { cod: '', denumireRO: '', denumireDE: '' };
  editingIndexOp: number | null = null;

  get operatiiFiltrate(): OperatieLogistica[] {
    const term = this.searchTextOp.trim().toLowerCase();
    let lista = !term
      ? [...this.operatii]
      : this.operatii.filter(o => o.cod.toLowerCase().includes(term) || o.denumireRO.toLowerCase().includes(term) || o.denumireDE.toLowerCase().includes(term));

    lista.sort((a, b) => {
      const va = a[this.sortKeyOp as 'cod' | 'denumireRO' | 'denumireDE'].toLowerCase();
      const vb = b[this.sortKeyOp as 'cod' | 'denumireRO' | 'denumireDE'].toLowerCase();
      if (va < vb) return this.sortAscOp ? -1 : 1;
      if (va > vb) return this.sortAscOp ? 1 : -1;
      return 0;
    });
    return lista;
  }

  setSortOp(key: SortKeyOp) {
    if (this.sortKeyOp === key) { this.sortAscOp = !this.sortAscOp; } 
    else { this.sortKeyOp = key; this.sortAscOp = true; }
  }

  selectRowOp(index: number) { this.selectedIndexOp = index; }
  openAddFormOp() { this.isEditModeOp = false; this.formModelOp = { cod: '', denumireRO: '', denumireDE: '' }; this.editingIndexOp = null; this.showFormOp = true; }
  openEditFormOp(item: OperatieLogistica, index: number) { this.isEditModeOp = true; this.formModelOp = { ...item }; this.editingIndexOp = index; this.showFormOp = true; }
  closeFormOp() { this.showFormOp = false; }
  
  saveFormOp() {
    if (!this.formModelOp.cod.trim() || !this.formModelOp.denumireRO.trim()) return;
    if (this.isEditModeOp && this.editingIndexOp !== null) { this.operatii[this.editingIndexOp] = { ...this.formModelOp }; } 
    else { this.operatii.push({ ...this.formModelOp }); }
    this.closeFormOp();
  }

  deleteItemOp(index: number) { this.operatii.splice(index, 1); if (this.selectedIndexOp === index) this.selectedIndexOp = null; }
  listeazaOp() { window.print(); }
  salveazaOp() { console.log('Salvare operații:', this.operatii); }

  // =========================================================
  // ---- GRUPURI MUNCA (conectat la backend) ----
  // =========================================================

  searchTextGrup: string = '';
  sortKeyGrup: SortKeyGrup = 'grup';
  sortAscGrup: boolean = true;
  isLoadingGrupuri: boolean = false;

  grupuriMuncaData: GrupMunca[] = [];

  // ---- Adăugare grup nou ----
  showFormGrupNou: boolean = false;
  isSavingGrupNou: boolean = false;
  formModelGrupNou: { nume: string } = { nume: '' };

  loadGrupuriMunca() {
    this.isLoadingGrupuri = true;
    this.nomenclatureService.getGrupuriMunca().subscribe({
      next: data => { this.grupuriMuncaData = data; this.isLoadingGrupuri = false; },
      error: err => { console.error(err); this.isLoadingGrupuri = false; }
    });
  }

  get grupuriFiltrate(): GrupMunca[] {
    const term = this.searchTextGrup.trim().toLowerCase();
    const sursa = this.grupuriMuncaData;
    let lista = !term
      ? [...sursa]
      : sursa.filter(g =>
          g.grup.toLowerCase().includes(term) ||
          g.membri.join(', ').toLowerCase().includes(term)
        );

    lista.sort((a, b) => {
      const va = this.sortKeyGrup === 'membri' ? a.membri.join(', ').toLowerCase() : a.grup.toLowerCase();
      const vb = this.sortKeyGrup === 'membri' ? b.membri.join(', ').toLowerCase() : b.grup.toLowerCase();
      if (va < vb) return this.sortAscGrup ? -1 : 1;
      if (va > vb) return this.sortAscGrup ? 1 : -1;
      return 0;
    });
    return lista;
  }

  setSortGrup(key: SortKeyGrup) {
    if (this.sortKeyGrup === key) { this.sortAscGrup = !this.sortAscGrup; }
    else { this.sortKeyGrup = key; this.sortAscGrup = true; }
  }

  openAddFormGrupNou() {
    this.formModelGrupNou = { nume: '' };
    this.showFormGrupNou = true;
  }

  closeFormGrupNou() {
    this.showFormGrupNou = false;
  }

  saveFormGrupNou() {
    const nume = this.formModelGrupNou.nume.trim();
    if (!nume) return;

    this.isSavingGrupNou = true;
    this.nomenclatureService.createGrupMunca(nume).subscribe({
      next: () => {
        this.isSavingGrupNou = false;
        this.closeFormGrupNou();
        this.loadGrupuriMunca();
      },
      error: err => {
        this.isSavingGrupNou = false;
        if (err?.status === 409) {
          alert('Există deja un grup cu acest nume.');
        } else {
          console.error(err);
          alert('Eroare la adăugarea grupului.');
        }
      }
    });
  }

  // ---- Lista de nume de grupuri, folosita ca dropdown in formularul Utilizator PMB ----
  get numeGrupuriDisponibile(): string[] {
    const nume = this.grupuriMuncaData.map(g => g.grup);
    const grupCurent = this.formModelUtil?.grup?.trim();
    if (grupCurent && !nume.some(n => n.toLowerCase() === grupCurent.toLowerCase())) {
      nume.push(grupCurent);
    }
    return nume.sort((a, b) => a.localeCompare(b));
  }

  listeazaGrup() { window.print(); }

}