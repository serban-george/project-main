from typing import Optional, List
from datetime import date

from pydantic import BaseModel
from sqlalchemy.orm import Session

from nomenclature.models import UtilizatorPMB, GrupMuncaEntity


# ============================== SCHEME (Pydantic) ==============================

class UtilizatorPMBCreate(BaseModel):
    marca: str
    nume: str
    functie: Optional[str] = None
    grup: Optional[str] = None
    acces: bool = True
    user: str
    nivelAcces: str = "Vizualizare"
    activ: bool = True
    dataActiv: Optional[date] = None


class UtilizatorPMBUpdate(UtilizatorPMBCreate):
    id: int


class GrupMunca(BaseModel):
    grup: str
    membri: List[str]


class GrupMuncaCreate(BaseModel):
    nume: str


# ---- Serializare: rand DB (snake_case) -> dict (camelCase, ca in Angular) ----

def serialize_utilizator(u: UtilizatorPMB):
    return {
        "id": u.id,
        "marca": u.marca,
        "nume": u.nume,
        "functie": u.functie,
        "grup": u.grup,
        "acces": u.acces,
        "user": u.user,
        "nivelAcces": u.nivel_acces,
        "activ": u.activ,
        "dataActiv": u.data_activ.isoformat() if u.data_activ else None,
    }


# ============================== UTILIZATORI PMB ==============================

def get_all_utilizatori_pmb(db: Session):
    return [
        serialize_utilizator(u)
        for u in db.query(UtilizatorPMB).order_by(UtilizatorPMB.nume.asc()).all()
    ]


def create_utilizator_pmb(db: Session, payload: UtilizatorPMBCreate):
    obj = UtilizatorPMB(
        marca=payload.marca,
        nume=payload.nume,
        functie=payload.functie,
        grup=payload.grup,
        acces=payload.acces,
        user=payload.user,
        nivel_acces=payload.nivelAcces,
        activ=payload.activ,
        data_activ=payload.dataActiv,
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return serialize_utilizator(obj)


def update_utilizator_pmb(db: Session, payload: UtilizatorPMBUpdate):
    obj = db.query(UtilizatorPMB).filter(UtilizatorPMB.id == payload.id).first()
    if not obj:
        return None

    obj.marca = payload.marca
    obj.nume = payload.nume
    obj.functie = payload.functie
    obj.grup = payload.grup
    obj.acces = payload.acces
    obj.user = payload.user
    obj.nivel_acces = payload.nivelAcces
    obj.activ = payload.activ
    obj.data_activ = payload.dataActiv

    db.commit()
    db.refresh(obj)
    return serialize_utilizator(obj)


def delete_utilizator_pmb(db: Session, utilizator_id: int):
    obj = db.query(UtilizatorPMB).filter(UtilizatorPMB.id == utilizator_id).first()
    if not obj:
        return False
    db.delete(obj)
    db.commit()
    return True


def toggle_activ_utilizator_pmb(db: Session, utilizator_id: int):
    obj = db.query(UtilizatorPMB).filter(UtilizatorPMB.id == utilizator_id).first()
    if not obj:
        return None
    obj.activ = not obj.activ
    db.commit()
    db.refresh(obj)
    return serialize_utilizator(obj)


# ============================== GRUPURI MUNCA ==============================
# Grupurile "exista" acum in doua locuri, combinate la citire:
#   1. nom_grupuri_munca  -> lista oficiala de grupuri (create manual din UI)
#   2. UtilizatorPMB.grup -> cine e alocat in fiecare grup (text liber)
#
# Un grup din (1) fara niciun utilizator din (2) apare cu membri: [].

def get_grupuri_munca(db: Session) -> List[dict]:
    grupuri_definite = (
        db.query(GrupMuncaEntity).order_by(GrupMuncaEntity.nume.asc()).all()
    )

    rows = (
        db.query(UtilizatorPMB.grup, UtilizatorPMB.user)
        .filter(UtilizatorPMB.grup.isnot(None), UtilizatorPMB.grup != "")
        .filter(UtilizatorPMB.activ.is_(True))
        .all()
    )

    # cheie normalizata (trim + lower) -> {"label": eticheta originala, "membri": [...]}
    membri_pe_grup: dict = {}
    for grup_raw, user in rows:
        cheie = grup_raw.strip().lower()
        if cheie not in membri_pe_grup:
            membri_pe_grup[cheie] = {"label": grup_raw.strip(), "membri": []}
        if user and user not in membri_pe_grup[cheie]["membri"]:
            membri_pe_grup[cheie]["membri"].append(user)

    rezultat = []
    chei_definite = set()

    for g in grupuri_definite:
        cheie = g.nume.strip().lower()
        chei_definite.add(cheie)
        info = membri_pe_grup.get(cheie)
        rezultat.append({
            "grup": g.nume,
            "membri": info["membri"] if info else [],
        })

    # Siguranta pentru date vechi: daca un utilizator are un `grup` text
    # care nu a fost (inca) definit explicit in nom_grupuri_munca, il
    # afisam oricum, ca sa nu "dispara" din pagina.
    for cheie, info in membri_pe_grup.items():
        if cheie not in chei_definite:
            rezultat.append({"grup": info["label"], "membri": info["membri"]})

    return sorted(rezultat, key=lambda g: g["grup"].lower())


def create_grup_munca(db: Session, payload: GrupMuncaCreate):
    nume_curatat = payload.nume.strip()
    if not nume_curatat:
        return None

    exista = (
        db.query(GrupMuncaEntity)
        .filter(GrupMuncaEntity.nume.ilike(nume_curatat))
        .first()
    )
    if exista:
        return "DUPLICAT"

    obj = GrupMuncaEntity(nume=nume_curatat)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return {"grup": obj.nume, "membri": []}