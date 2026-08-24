# ============================================================================
# customer_support/models.py
# Ticket = rescris pentru noua structura a tabului Tickets.
# Order, Suggestion, Complaint = RECONSTRUITE dupa init_db.sql (coloanele cs_orders,
# cs_suggestions, cs_complaints pe care mi le-ai aratat) — nu sunt fisierul tau
# original (l-am pierdut cand ai suprascris tot models.py cu versiunea partiala
# de mai devreme). Daca dupa ce pornesti serverul mai apar erori de coloane
# lipsa/gresite pentru orders/suggestions/complaints, trimite-mi eroarea exacta.
# ============================================================================

from sqlalchemy import Column, Integer, String, Text, DateTime, Date, Time
from login.models import Base  # Base e definit aici, la fel ca pentru User (vezi login/main.py)


class Ticket(Base):
    __tablename__ = "cs_tickets"

    id = Column(Integer, primary_key=True, index=True, autoincrement=False)
    # ^ autoincrement=False pentru ca id-ul NU mai e dat automat de baza de date —
    #   e calculat manual in create_ticket() ca "primul numar liber" (1,2,3...),
    #   sub un lacat Python (threading.Lock) care serializeaza crearile ca sa nu
    #   se suprapuna doi useri simultani. Vezi customer_support/main.py.

    initiator = Column(String, nullable=False)
    echipa = Column(String, nullable=True)
    tip_interventie = Column(String, nullable=True)
    descriere_simptom = Column(String, nullable=True)
    sectie = Column(String, nullable=True)
    linie = Column(String, nullable=True)
    cod_afectat = Column(String, nullable=True)
    denumire_produs = Column(String, nullable=True)
    prioritate = Column(String, nullable=True)
    termen_initiat = Column(DateTime, nullable=False)
    termen_cerut = Column(Time, nullable=True)
    status = Column(String, nullable=False, default="Deschis")


class Order(Base):
    __tablename__ = "cs_orders"

    id = Column(Integer, primary_key=True, index=True)
    numar_comanda = Column(String(100), unique=True, nullable=False)
    client = Column(String(255), nullable=False)
    produs = Column(String(255), nullable=False)
    cantitate = Column(Integer, nullable=False, default=1)
    status = Column(String(50), nullable=False, default="In procesare")
    data_comanda = Column(Date, nullable=False)

    categorie_produs = Column(String(100), nullable=True)
    furnizor = Column(String(255), nullable=True)
    prioritate = Column(String(50), nullable=True)

    numar_intern = Column(String(100), nullable=True)
    initiator = Column(String(255), nullable=True)
    sectie = Column(String(255), nullable=True)
    linie = Column(String(255), nullable=True)
    locatie = Column(String(255), nullable=True)
    responsabil = Column(String(255), nullable=True)
    cauza_interventie = Column(Text, nullable=True)
    explicatie = Column(Text, nullable=True)
    operatii_suplimentare = Column(Text, nullable=True)
    termen_data = Column(Date, nullable=True)
    termen_ora = Column(Time, nullable=True)
    kpi = Column(String(255), nullable=True)
    de_la_ora = Column(Time, nullable=True)
    pana_la_ora = Column(Time, nullable=True)


class Suggestion(Base):
    __tablename__ = "cs_suggestions"

    id = Column(Integer, primary_key=True, index=True)
    titlu = Column(String(255), nullable=False)
    descriere = Column(Text, nullable=True)
    autor = Column(String(255), nullable=False)
    categorie = Column(String(100), nullable=False, default="Funcționalitate")
    status = Column(String(50), nullable=False, default="Nou")
    data_trimitere = Column(Date, nullable=False)

    prioritate = Column(String(50), nullable=True)

    numar_intern = Column(String(100), nullable=True)
    initiator = Column(String(255), nullable=True)
    sectie = Column(String(255), nullable=True)
    linie = Column(String(255), nullable=True)
    locatie = Column(String(255), nullable=True)
    responsabil = Column(String(255), nullable=True)
    cauza_interventie = Column(Text, nullable=True)
    explicatie = Column(Text, nullable=True)
    operatii_suplimentare = Column(Text, nullable=True)
    termen_data = Column(Date, nullable=True)
    termen_ora = Column(Time, nullable=True)
    kpi = Column(String(255), nullable=True)
    de_la_ora = Column(Time, nullable=True)
    pana_la_ora = Column(Time, nullable=True)


class Complaint(Base):
    __tablename__ = "cs_complaints"

    id = Column(Integer, primary_key=True, index=True)
    titlu = Column(String(255), nullable=False)
    descriere = Column(Text, nullable=True)
    client = Column(String(255), nullable=False)
    severitate = Column(String(50), nullable=False, default="Medie")
    status = Column(String(50), nullable=False, default="Deschis")
    data_trimitere = Column(Date, nullable=False)

    numar_intern = Column(String(100), nullable=True)
    initiator = Column(String(255), nullable=True)
    sectie = Column(String(255), nullable=True)
    linie = Column(String(255), nullable=True)
    locatie = Column(String(255), nullable=True)
    responsabil = Column(String(255), nullable=True)
    cauza_interventie = Column(Text, nullable=True)
    explicatie = Column(Text, nullable=True)
    operatii_suplimentare = Column(Text, nullable=True)
    termen_data = Column(Date, nullable=True)
    termen_ora = Column(Time, nullable=True)
    kpi = Column(String(255), nullable=True)
    de_la_ora = Column(Time, nullable=True)
    pana_la_ora = Column(Time, nullable=True)


# ============================================================================
# MIGRARE TICKETS: baza de date reala e SQLite (vezi DB_URL din .env), nu Postgres.
# Foloseste database/run_migration.py (recreeaza tabela cs_tickets curat, cu
# noua structura) — nu ALTER TABLE manual, SQLite are suport limitat pentru asta.
# Order/Suggestion/Complaint NU au fost modificate, deci n-ar trebui sa aiba
# nevoie de nicio migrare — doar Ticket s-a schimbat structural.
# ============================================================================