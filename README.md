# Undangan Digital Fakhriy & Nisa

Undangan digital resepsi pernikahan Muhammad Fakhriy Ismail, A.Md. dan Khoirunnisa Nova, S.M.

- Resepsi: Selasa, 19 Januari 2027, pukul 19.00 WITA sampai selesai
- Tempat: Gedung Haji Bate, Jl. Tumanurung Raya No. 3, Sungguminasa, Gowa

## Isi folder

```
index.html   Halaman undangan (HTML, CSS, dan JavaScript dalam satu file)
favicon.svg  Ikon tab browser (monogram F/N)
font/        Font yang di-host sendiri (woff2) beserta lisensinya
foto/        Foto mempelai dan galeri (WebP, sudah dioptimalkan) dan sampul.jpg untuk pratinjau tautan
musik/       Musik latar (MP3)
video/       Video pembuka setelah "Buka Undangan" (MP4, tanpa suara)
api/         Fungsi Vercel untuk sampul pratinjau tautan yang memuat nama tamu
vercel.json  Aturan Vercel: crawler pratinjau dengan ?to= diarahkan ke api/undangan.js
package.json Dependensi fungsi api/ (sharp, opentype.js)
```

## Menjalankan

Buka `index.html` langsung di browser, atau unggah seluruh folder ke Vercel. Halaman undangan sendiri statis dan bisa dibuka di hosting statis mana pun; hanya sampul pratinjau bernama tamu (folder `api/`) yang membutuhkan Vercel.

Nama tamu bisa dipersonalisasi lewat parameter URL, misalnya `index.html?to=Nama%20Tamu`.

## Pratinjau tautan

Saat tautan undangan dikirim lewat WhatsApp atau aplikasi lain, pratinjaunya menampilkan sampul undangan (1200×630). Isinya foto mempelai di depan tirai merah (sama dengan cover), "UNDANGAN RESEPSI PERNIKAHAN", "FAKHRIY dan NISA", tanggal resepsi, lalu "Kepada Yth." dan nama tamu. Semua isi penting ada di persegi tengah (x 285 sampai 915), sehingga tetap utuh saat WhatsApp di Android memotongnya menjadi thumbnail persegi. Di iPhone gambar tampil selebar balon chat.

Nama tamu ikut tampil di sampul dan di keterangan pratinjau ("Kepada Yth. Nama Tamu. Selasa, 19 Januari 2027, ..."), cukup dengan mengirim tautan ber-`?to=`, misalnya `https://undangan-pernikahan-sable.vercel.app/?to=Bapak%20Andi`. Cara kerjanya:

- Route pertama di `vercel.json` (sebelum `handle: filesystem`, karena `rewrites` biasa kalah oleh `index.html`) mengarahkan permintaan `/?to=...` dari crawler pratinjau (WhatsApp, Facebook/Instagram/Messenger, iMessage, Telegram, X, Slack, Discord, LinkedIn) ke `api/undangan.js`. Fungsi ini mengirim `index.html` yang sama, dengan tag `og:description`, `description`, `og:url`, `og:image`, dan `og:image:alt` dialamatkan ke tamu. Browser tamu tidak pernah melewati fungsi ini dan tetap memuat halaman statis.
- `og:image` menunjuk ke `api/sampul.js?to=...`, yang menulis nama tamu di atas `api/_sampul/base.png` (sampul tanpa nama) dengan Cormorant Garamond 500, warna mawar tua, sama dengan nama tamu di cover. Nama digambar sebagai kurva vektor (opentype.js), lalu digabung dan disimpan sebagai JPEG sekitar 70 KB (sharp); WhatsApp membuang gambar di atas sekitar 300 KB. Nama panjang mengecil sampai 34 px, lalu dipecah menjadi dua baris. Karakter yang tidak ada di font (misalnya emoji) dilewati. Gambar disimpan CDN Vercel per nama.
- Tautan tanpa `?to=` memakai `foto/sampul.jpg`, sampul yang sama dengan sapaan "Bapak/Ibu/Saudara/i". Jika pembuatan sampul bernama gagal, fungsi mengirim file ini.

Membuat ulang sampul (wajib jika tanggal, nama, atau foto di sampul berubah): desainnya ada di `api/_sampul/design.html` (1200×630, nama tamu disembunyikan). Dari folder ini jalankan di PowerShell:

```
$u = 'file:///' + ((Resolve-Path api/_sampul/design.html).Path -replace '\\','/' -replace ' ','%20')
& "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --window-size=1200,630 --virtual-time-budget=3000 "--screenshot=$PWD\base2x.png" $u
python -c "from PIL import Image; Image.open('base2x.png').convert('RGB').resize((1200,630), Image.LANCZOS).save('api/_sampul/base.png', optimize=True)"
Remove-Item base2x.png
```

Nama tamu ditulis di garis dasar y 551; jika posisi "Kepada Yth." di desain berubah, sesuaikan `ONE_LINE.baseline` dan `TWO_LINES.center` di `api/_lib/sampul.js`. Setelah base diganti, buat ulang `foto/sampul.jpg` dengan `node -e "require('./api/_lib/sampul').renderSampul('Bapak/Ibu/Saudara/i').then(b => require('fs').writeFileSync('foto/sampul.jpg', b))"` (setelah `npm install`), lalu naikkan `v=` di `og:image` pada `index.html` dan `SAMPUL_VERSION` di `api/undangan.js` agar WhatsApp mengambil gambar baru. `package-lock.json` sengaja tidak disimpan supaya Vercel memasang sharp untuk Linux, bukan versi Windows.

Tag `og:url`, `og:image`, dan `link rel="canonical"` memakai alamat lengkap `https://undangan-pernikahan-sable.vercel.app/`. Alamat lama `undagan-pernikahan-sable.vercel.app` (tanpa huruf "n") masih bisa dibuka, tetapi Vercel mengalihkannya ke alamat tersebut, jadi bagikan alamat yang memakai "undangan". Jika undangan dipindah ke domain lain, ganti alamat di ketiga tag tersebut. WhatsApp menyimpan pratinjau lama selama beberapa waktu, jadi perubahan gambar mungkin baru terlihat setelah beberapa jam atau dengan tautan baru (misalnya menambahkan `?to=` nama tamu).

## Musik

Halaman memutar `musik/lagu-pernikahan-kita.mp3` (Lagu Pernikahan Kita, Tiara Andini & Arsy Widianto) setelah tombol "Buka Undangan" ditekan, berulang terus. File baru diunduh saat tombol itu ditekan (`preload="none"`), jadi tamu yang hanya membuka tautan tidak menghabiskan kuota untuk musik. Pada jaringan 4G lambat, musik mulai terdengar kurang dari setengah detik setelah tombol ditekan karena MP3 diputar sambil diunduh. File ini sudah dipotong di akhir lagu (detik 262,5, tanpa jeda hening) dan dikompres ke MP3 128 kbps (4,2 MB). Untuk mengganti lagu, timpa file tersebut dengan nama yang sama. Jika file tidak ada atau gagal diputar, undangan tetap berjalan dan tombol musik tampil dalam keadaan berhenti.

## Video pembuka

Setelah tamu menekan "Buka Undangan", pintu cover terbuka ke film pembuka 18 detik (`video/pembuka.mp4`, 720×1280, H.264, tanpa suara, 0,9 MB). Lagu undangan sudah mulai berputar dari ketukan yang sama, jadi film dan lagu berjalan bersama. Setelah film selesai (atau dilewati), film terangkat ke atas seperti tirai dengan garis emas di tepinya, dan halaman undangan muncul dari bawah sambil nama mempelai mulai beranimasi. Film tidak lagi memudar di atas halaman, jadi teks film dan hero tidak pernah tampil bertumpuk.

- Film ini tidak mengulang isi undangan (tanpa tanggal, tempat, ayat, atau jadwal). Isinya kata-kata ajakan untuk datang, dengan gaya visual undangan (mawar, bingkai emas, monogram F/N): "Assalamu’alaikum Warahmatullahi Wabarakatuh", "Dengan penuh sukacita kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan berbagi kebahagiaan", "Kehadiran dan doa restu adalah hadiah terindah bagi kami", lalu "Sampai jumpa di hari istimewa kami" dengan foto mempelai dalam bingkai lengkung dan tanda tangan "Kami yang berbahagia, Fakhriy & Nisa". Setiap baris muncul mengikuti ketukan lagu.
- Tombol "Lewati" muncul di kanan atas sejak detik ke-1,2. Tombol Esc juga melewati film. Tombol musik tetap bisa ditekan selama film diputar.
- File film baru diunduh saat tombol "Buka Undangan" ditekan, jadi tidak menambah beban saat tautan pertama dibuka.
- Film tidak diputar jika perangkat meminta animasi dikurangi (`prefers-reduced-motion`) atau mode hemat data aktif. Jika file gagal dimuat, belum mulai dalam 3,5 detik, atau macet 4 detik, undangan langsung terbuka tanpa film.
- Di HP yang lebih tinggi dari 9:16, film mengisi layar dan sedikit terpotong di sisi kiri-kanan yang kosong. Di layar yang lebih lebar (desktop, tablet), film tampil sebagai kolom seperti halaman. Bingkai emas ganda di tepi film digambar oleh CSS (sama dengan cover), sehingga selalu utuh.

Film dibuat dengan [HyperFrames](https://hyperframes.heygen.com) lewat alur `/brag`. Proyeknya ada di luar repo, di `../brag-output-2026-11-28-182826/composition/`. Folder yang sama juga berisi versi untuk dibagikan (`brag.mp4`, 1080×1920 dengan bingkai dan lagu), posternya (`brag.jpg`), dan teks share (`share-copy.txt`). Versi film sebelumnya (yang masih menampilkan nama, ayat, tanggal, dan tempat) tersimpan di `../brag-output/`. Untuk membuat ulang versi web setelah mengubah komposisi, jalankan dari folder `brag-output-2026-11-28-182826/composition`:

```
echo {"showFrame":false} > ..\web-vars.json
npx hyperframes render --quality delivery --variables-file ..\web-vars.json --output ../web-noframe.mp4
ffmpeg -y -i ../web-noframe.mp4 -an -vf scale=720:1280:flags=lanczos -c:v libx264 -preset slow -crf 26 -profile:v high -level 4.0 -pix_fmt yuv420p -movflags +faststart ../../undangan-fakhriy-nova/video/pembuka.mp4
```

## Foto

Section Mempelai memakai `foto/mempelai-fakhriy.webp` dan `foto/mempelai-nisa.webp`. Cover (layar "Buka Undangan") memakai `foto/cover.webp` di HP dan tablet, yaitu potongan atas `galeri-11` berukuran 800×768. Di layar lebar, cover memakai `foto/galeri-11.webp` utuh di sisi kiri. Untuk mengganti foto cover, buat potongan baru dengan nama `cover.webp` (sekitar 800×768, bagian kepala sampai pinggang), lalu ganti juga `galeri-11.webp` di tag `<picture>` dan `<link rel="preload">` di `index.html` jika foto layar lebarnya ingin diganti. Hero memakai `foto/hero.webp`, section "bersama" memakai `foto/bersama-480.webp` dan `bersama-780.webp`, dan penutup memakai `foto/penutup.webp`. Section Galeri memakai `foto/galeri-01.webp` sampai `galeri-13.webp` (800×1200, untuk tampilan penuh) dan versi `-480.webp` (480×720, untuk baris foto yang berjalan otomatis). Baris foto bisa digeser, berhenti saat disentuh atau saat tombol jeda ditekan, dan tombol "Lihat Semua Foto" membuka semua foto dalam lightbox. Untuk mengganti foto, timpa file dengan nama dan ukuran yang sama, lalu perbarui teks `alt` di `index.html` jika isi fotonya berbeda.

## Font

Font di folder `font/` di-host sendiri. Tiga file dipangkas (subset) hanya ke huruf yang dipakai agar unduhan awal lebih ringan:

- `amiri-normal-arabic.woff2` (32 KB, aslinya 106 KB): hanya huruf dan harakat ayat QS. Ar-Rum: 21 di section Ayat.
- `amiri-normal-latin.woff2` (kurang dari 1 KB, aslinya 19 KB): hanya spasi di antara kata ayat.
- `cormorantgaramond-italic-latin-ext.woff2` (16 KB, aslinya 34 KB): Latin Extended-A dan huruf transliterasi (ā ī ū ḥ ṣ ṭ ḍ ẓ ʿ ʾ) untuk teks miring, termasuk ucapan tamu.

Jika teks Arab di section Ayat diganti, font Amiri harus dibuat ulang. Jika tidak, huruf baru akan tampil dengan font cadangan. File aslinya ada di riwayat git commit `ee0df6a`. Jalankan di Command Prompt dari folder ini, dengan teks Arab baru disimpan di `ayat.txt` (UTF-8):

```
git show ee0df6a:font/amiri-normal-arabic.woff2 > amiri-asli.woff2
python -m pip install fonttools brotli
python -m fontTools.subset amiri-asli.woff2 --text-file=ayat.txt --unicodes=U+200C,U+200D,U+060C,U+061B,U+061F,U+06D4,U+FD3E,U+FD3F --layout-features=* --flavor=woff2 --output-file=font/amiri-normal-arabic.woff2
del amiri-asli.woff2
```

## Warna

Tema terang "Blush & Sage": latar gading dan merah muda pucat, judul dan tombol mawar tua, ornamen emas, daun sage. Section Ayat adalah satu-satunya blok berwarna tua. Semua warna diatur lewat variabel CSS di `:root` pada `index.html` (`--ivory`, `--blush-bg`, `--rose`, `--gold`, `--sage`, dan lainnya). Warna mawar SVG ada di gradien `#rp`, `#rp2`, dan `#lg`.

## Tanda Kasih

Section Tanda Kasih (`#hadiah`) menampilkan rekening BCA dan Mandiri setelah tamu menekan "Lihat Rekening". Nomor dan nama pemilik ditulis langsung di `index.html`. Untuk mengganti rekening, ubah teks nomor, atribut `data-copy` (nomor yang disalin), dan `data-bank` pada kartu yang sama.

## Konfirmasi kehadiran dan ucapan

Form "Kehadiran" dan "Doa Restu" dikirim lewat WhatsApp tamu sendiri ke nomor 0813-4265-0527. Setelah tamu menekan "Kirim Konfirmasi" atau "Kirim Ucapan", WhatsApp terbuka dengan chat ke nomor itu dan pesan yang sudah terisi. Pesan baru sampai setelah tamu menekan Kirim di WhatsApp. Halaman menyebutkan hal ini di bawah tombol, di kartu "Terima kasih", dan lewat tombol "Buka WhatsApp lagi" jika WhatsApp sempat tertutup.

Contoh pesan yang diterima:

```
*Konfirmasi Kehadiran*
Resepsi Fakhriy & Nisa, Selasa, 19 Januari 2027

Nama: Bapak Andi
Kehadiran: Hadir
Jumlah: 2 orang
```

```
*Ucapan & Doa Restu*
untuk Fakhriy & Nisa

Dari: Bapak Andi

Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.
```

Untuk mengganti nomor tujuan, ubah `waTo` di objek `EVENT` di `index.html`. Tulis dengan kode negara, tanpa tanda plus dan tanpa angka 0 di depan (contoh `6281342650527`). Nomor ini terlihat oleh siapa pun yang membuka kode halaman.

## Status

Tidak ada server. RSVP dan ucapan hanya sampai lewat WhatsApp seperti di atas. Daftar ucapan di halaman tetap berisi dua ucapan contoh, dan ucapan yang dikirim tamu hanya tampil di HP tamu itu selama halaman terbuka. Jumlah Aamiin tidak disimpan.

## Kredit

- Font Cormorant Garamond, Pinyon Script, dan Amiri: SIL Open Font License 1.1. Teks lisensi ada di folder `font/`.
- Ikon: [Phosphor Icons](https://phosphoricons.com), MIT License, Copyright (c) 2023 Phosphor Icons.
- Musik: Lagu Pernikahan Kita, Tiara Andini & Arsy Widianto.
- Foto: dokumentasi prewedding mempelai (dari undangan akad di inv.nstory.id).
- Peta: Google Maps embed.
