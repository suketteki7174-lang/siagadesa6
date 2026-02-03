// ===== Firebase =====
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

// CONFIG FIREBASE
const firebaseConfig = {
  apiKey: "ISI API KEY",
  authDomain: "ISI AUTH DOMAIN",
  projectId: "ISI PROJECT ID",
  storageBucket: "ISI STORAGE",
  messagingSenderId: "ISI SENDER ID",
  appId: "ISI APP ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);


// ======================
// PETA
// ======================
const map = L.map('map').setView([-7.923, 114.212], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

const alarmAudio = document.getElementById('alarmAudio');


// ======================
// SUARA
// ======================
const suaraKondisi = {
    "Pencurian": "pencurian.mp3",
    "Banjir": "banjir.mp3",
    "Longsor": "longsor.mp3",
    "Kebakaran": "kebakaran.mp3",
    "Kecelakaan": "kecelakaan.mp3",
    "Lainnya": "lainnya.mp3"
};


// ======================
// KIRIM LAPORAN KE FIREBASE
// ======================
document.getElementById('laporForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    navigator.geolocation.getCurrentPosition(async function(position) {

        const data = {
            nama: document.getElementById('nama').value,
            rt: document.getElementById('rt').value,
            rw: document.getElementById('rw').value,
            dusun: document.getElementById('dusun').value,
            desa: document.getElementById('desa').value,
            kondisi: document.getElementById('kondisi').value,
            keterangan: document.getElementById('keterangan').value,
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            waktu: new Date()
        };

        await addDoc(collection(db, "laporan"), data);

        alert("✅ Laporan terkirim");

        document.getElementById('laporForm').reset();

    });

});


// ======================
// AMBIL DATA REALTIME
// ======================
onSnapshot(collection(db, "laporan"), (snapshot) => {

    snapshot.docChanges().forEach((change) => {

        if (change.type === "added") {

            const d = change.doc.data();

            L.marker([d.lat, d.lng]).addTo(map)
            .bindPopup(`
                <b>${d.kondisi}</b><br>
                ${d.nama}<br>
                RT/RW ${d.rt}/${d.rw}<br>
                ${d.keterangan}
            `);

            // bunyi alarm
            if (suaraKondisi[d.kondisi]) {
                alarmAudio.src = suaraKondisi[d.kondisi];
                alarmAudio.play();
            }

        }

    });

});
