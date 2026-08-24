from sqlalchemy import Column, Integer, String, Boolean, Date

# Presupun ca Base e definit in login/models.py, la fel ca User (conform
# conventiei tale). Daca Base e in alta parte, schimba doar linia de import.
from login.models import Base


class UtilizatorPMB(Base):
    """
    Sursa unica pentru utilizatorii PMB. Grupul (`grup`) e text liber,
    scris de admin la mana - se coreleaza cu GrupMuncaEntity.nume doar
    prin continut (nu e foreign key), ca sa nu stricam datele vechi.
    """
    __tablename__ = "nom_utilizatori_pmb"

    id = Column(Integer, primary_key=True, index=True)
    marca = Column(String(50), nullable=False)
    nume = Column(String(150), nullable=False)
    functie = Column(String(150), nullable=True)
    grup = Column(String(100), nullable=True, index=True)
    acces = Column(Boolean, default=True)
    user = Column(String(50), unique=True, nullable=False, index=True)
    nivel_acces = Column(String(25), nullable=False, default="Vizualizare")  # Admin | Editare | Vizualizare
    activ = Column(Boolean, default=True)
    data_activ = Column(Date, nullable=True)


class GrupMuncaEntity(Base):
    """
    Grupurile de lucru definite explicit din pagina Nomenclator > Grupuri.
    Spre deosebire de UtilizatorPMB.grup (text liber), aici un grup poate
    exista chiar daca nu are inca niciun utilizator alocat - membrii se
    calculeaza separat, la citire, din UtilizatorPMB.grup.
    """
    __tablename__ = "nom_grupuri_munca"

    id = Column(Integer, primary_key=True, index=True)
    nume = Column(String(100), unique=True, nullable=False, index=True)