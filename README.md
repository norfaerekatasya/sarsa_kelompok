# SARSA — Presentasi Interaktif Kelompok 9

Materi pembelajaran algoritma **SARSA (State–Action–Reward–State–Action)** dengan studi kasus navigasi robot pada Grid World 4 × 5.

## Isi presentasi

1. Pengantar Reinforcement Learning dan komponen dasarnya.
2. Pengertian serta karakteristik algoritma SARSA.
3. Pseudocode dan flowchart proses SARSA.
4. Rumus pembaruan Q-value dan penjelasan parameternya.
5. Studi kasus robot pada Grid World 4 × 5.
6. Perhitungan manual satu kali pembaruan Q-value.
7. Implementasi algoritma menggunakan Python.
8. Hasil program dan jalur robot yang dipelajari.
9. Kesimpulan.

## File

- `index.html` — presentasi interaktif 9 slide.
- `style.css` — desain dan tata letak presentasi.
- `script.js` — navigasi slide dan interaksi Grid World.
- `sarsa_grid_world.py` — implementasi Python sesuai program studi kasus.

## Menjalankan program Python

Pada slide implementasi, tombol **Jalankan program Python di slide ini** mengeksekusi file `sarsa_grid_world.py` langsung di browser menggunakan Pyodide (memerlukan koneksi internet saat memuat runtime). Alternatifnya, program dapat dijalankan secara lokal. Pastikan Python sudah terpasang, buka terminal pada folder repository, kemudian jalankan:

```bash
python sarsa_grid_world.py
```

Program menggunakan library bawaan Python, sehingga tidak memerlukan instalasi package tambahan.

## Hasil program

Dengan konfigurasi dan `random.seed(42)` pada kode, jalur yang diperoleh:

```text
Jalur yang dipelajari robot:
[(0, 0), (1, 0), (2, 0), (2, 1), (2, 2), (3, 2), (3, 3), (3, 4)]

Berhasil mencapai tujuan: True
```

Robot berhasil mencapai tujuan dalam 7 langkah setelah 3.000 episode pembelajaran.

Perhitungan manual pada presentasi (`Q baru = -0,1`) merupakan contoh satu kali pembaruan Q-value, sedangkan jalur di atas merupakan hasil kebijakan setelah keseluruhan proses pembelajaran.

## Membuka presentasi

Buka `index.html` di browser atau gunakan ekstensi Live Server di Visual Studio Code.

## GitHub Pages

1. Buka **Settings** pada repository.
2. Pilih **Pages**.
3. Pada **Build and deployment**, pilih **Deploy from a branch**.
4. Pilih branch **main** dan folder **/ (root)**.
5. Klik **Save** dan tunggu deployment selesai.

Repository: https://github.com/norfaerekatasya/sarsa_kelompok
