const NPM = "251713421";  
const KELAS = "B";

class ServerTimeoutError extends Error {
  constructor(message) {
    super(message);
    this.name = "ServerTimeoutError";
  }
}

function kirimNilaiKePusat(npm, kelas, dataNilai, statusServer) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (statusServer === "OK") {
        resolve({ pesan: "Sinkronisasi nilai sukses", mahasiswa: npm, kelas: kelas, data: dataNilai });
      } else if (statusServer === "TIMEOUT") {
        reject(new ServerTimeoutError("Server pusat tidak merespons (Timeout)!"));
      } else {
        reject(new Error("Koneksi database pusat terputus!"));
      }
    }, 500);
  });
}

async function eksekusiSinkronisasi(npm, kelas, dataNilai, statusServer) {
  try {
    const hasil = await kirimNilaiKePusat(npm, kelas, dataNilai, statusServer);
    console.log(`[Kelas ${kelas} - ${npm}] ` + JSON.stringify(hasil));
  } catch (error) {
    if (error instanceof ServerTimeoutError) {
      console.log(`[Kelas ${kelas} - ${npm}] [PERINGATAN LOKAL] ` + error.message + " (Silakan coba lagi nanti)");
    } else {
      console.log(`[Kelas ${kelas} - ${npm}] [CRITICAL LOG] Error diteruskan ke Global Handler...`);
      throw error; // re-throw tanpa membuat Error baru
    }
  } finally {
    console.log(`[Kelas ${kelas} - ${npm}] [FINALLY] Menutup sesi koneksi database & membersihkan cache...`);
  }
}

async function main() {
  await eksekusiSinkronisasi(NPM, KELAS, null, "TIMEOUT");

  try {
    await eksekusiSinkronisasi(NPM, KELAS, null, "DB_DOWN");
  } catch (err) {
    console.log(`[Kelas ${KELAS} - ${NPM}] [GLOBAL HANDLER] Menangkap fatal error: ` + err.message);
  }

  await eksekusiSinkronisasi(NPM, KELAS, { matkul: "PBO", nilai: "A" }, "OK");
}

main();