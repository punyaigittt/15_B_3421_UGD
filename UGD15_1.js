const NPM = "251713421"; 
const KELAS = "B";

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

class PaymentRejectedError extends Error {
  constructor(message) {
    super(message);
    this.name = "PaymentRejectedError";
  }
}

function prosesPembayaran(npm, kelas, dataJSON, saldoDompet) {
  try {
    const data = JSON.parse(dataJSON);

    if (!data || typeof data.nominal !== "number" || data.nominal <= 0) {
      throw new ValidationError("Nominal transaksi tidak valid!");
    }
    if (data.nominal > saldoDompet) {
      throw new PaymentRejectedError("Saldo dompet tidak mencukupi untuk pembayaran!");
    }

    console.log(`[Kelas ${kelas} - ${npm}] Pembayaran Rp ${data.nominal} untuk ${data.tujuan} BERHASIL! Sisa saldo: Rp ${saldoDompet - data.nominal}`);
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.log(`[Kelas ${kelas} - ${npm}] [SYNTAX ERROR] Format JSON transaksi rusak!`);
    } else if (error instanceof ValidationError) {
      console.log(`[Kelas ${kelas} - ${npm}] [VALIDATION ERROR] ` + error.message);
    } else if (error instanceof PaymentRejectedError) {
      console.log(`[Kelas ${kelas} - ${npm}] [PAYMENT REJECTED] ` + error.message);
    } else {
      console.log(`[Kelas ${kelas} - ${npm}] [UNKNOWN ERROR] ` + error.message);
    }
  }
}

prosesPembayaran(NPM, KELAS, '{ "tujuan": "Listrik", "nominal": ', 500000);           
prosesPembayaran(NPM, KELAS, '{"tujuan": "Internet", "nominal": -50000}', 500000);     
prosesPembayaran(NPM, KELAS, '{"tujuan": "Laptop", "nominal": 1500000}', 500000);      
prosesPembayaran(NPM, KELAS, '{"tujuan": "Paket Data", "nominal": 100000}', 500000);   