"""SBU (Sertifikat Badan Usaha) model"""
from datetime import datetime

class SBURecord:
    def __init__(self, id=None, perusahaan=None, npwp=None, alamat=None,
                 kota=None, provinsi=None, telepon=None, email=None,
                 kualifikasi=None, klasifikasi=None, bidang=None,
                 sub_bidang=None, sertifikat=None, masa_berlaku=None,
                 status=None, grade=None, nilai_kontrak=None,
                 timestamp=None):
        self.id = id
        self.perusahaan = perusahaan
        self.npwp = npwp
        self.alamat = alamat
        self.kota = kota
        self.provinsi = provinsi
        self.telepon = telepon
        self.email = email
        self.kualifikasi = kualifikasi
        self.klasifikasi = klasifikasi
        self.bidang = bidang
        self.sub_bidang = sub_bidang
        self.sertifikat = sertifikat
        self.masa_berlaku = masa_berlaku
        self.status = status
        self.grade = grade
        self.nilai_kontrak = nilai_kontrak
        self.timestamp = timestamp or datetime.now()
    
    @classmethod
    def create_table(cls, conn):
        """Create sbu_records table"""
        cursor = conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS sbu_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                perusahaan TEXT NOT NULL,
                npwp TEXT,
                alamat TEXT,
                kota TEXT,
                provinsi TEXT,
                telepon TEXT,
                email TEXT,
                kualifikasi TEXT,
                klasifikasi TEXT,
                bidang TEXT,
                sub_bidang TEXT,
                sertifikat TEXT,
                masa_berlaku TEXT,
                status TEXT,
                grade TEXT,
                nilai_kontrak TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        conn.commit()
    
    def save(self, conn):
        """Save SBU record to database"""
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO sbu_records 
            (perusahaan, npwp, alamat, kota, provinsi, telepon, email,
             kualifikasi, klasifikasi, bidang, sub_bidang, sertifikat,
             masa_berlaku, status, grade, nilai_kontrak)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            self.perusahaan, self.npwp, self.alamat, self.kota,
            self.provinsi, self.telepon, self.email, self.kualifikasi,
            self.klasifikasi, self.bidang, self.sub_bidang, self.sertifikat,
            self.masa_berlaku, self.status, self.grade, self.nilai_kontrak
        ))
        self.id = cursor.lastrowid
        conn.commit()
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'id': self.id,
            'perusahaan': self.perusahaan,
            'npwp': self.npwp,
            'alamat': self.alamat,
            'kota': self.kota,
            'provinsi': self.provinsi,
            'telepon': self.telepon,
            'email': self.email,
            'kualifikasi': self.kualifikasi,
            'klasifikasi': self.klasifikasi,
            'bidang': self.bidang,
            'sub_bidang': self.sub_bidang,
            'sertifikat': self.sertifikat,
            'masa_berlaku': self.masa_berlaku,
            'status': self.status,
            'grade': self.grade,
            'nilai_kontrak': self.nilai_kontrak,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None
        }