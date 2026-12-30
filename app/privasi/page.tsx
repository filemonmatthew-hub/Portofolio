import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privasi | Filemon Games",
  description: "Data yang disimpan untuk papan peringkat game Filemon.",
};

const H = "mt-9 text-xl font-bold";
const P = "mt-3 leading-relaxed text-[#c9ccd8]";

export default function PrivasiPage() {
  return (
    <main lang="id" className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-3xl font-bold">Privasi papan peringkat</h1>
      <p className={P}>
        Halaman ini berlaku untuk login Google di Last Sorter, Kang Parkir Legend, Warung Madura 24 Jam,
        Awas Ketipu!, Penjaga Kos Berhantu dan Bengkel Kenangan. Semua game bisa dimainkan tanpa login. Berlaku mulai 28
        Desember 2026.
      </p>

      <h2 className={H}>Yang disimpan</h2>
      <ul className={`${P} list-disc space-y-2 pl-5`}>
        <li>Dari Google: email, nama dan alamat foto profil. Dipakai hanya untuk mengenali akunmu.</li>
        <li>Nama panggilan yang kamu pilih, skor terbaik di tiap game, dan kapan skor itu dicapai.</li>
        <li>Kode acak untuk tiap game yang kamu sambungkan, supaya kamu tidak perlu login terus.</li>
      </ul>

      <h2 className={H}>Yang dilihat orang lain</h2>
      <p className={P}>Nama panggilan dan skormu. Email, nama asli dan foto profil tidak ditampilkan.</p>

      <h2 className={H}>Disimpan di mana</h2>
      <p className={P}>
        Di Supabase, layanan database dengan server di Irlandia. Login ditangani Google. Datamu tidak
        dijual dan tidak dipakai untuk iklan.
      </p>

      <h2 className={H}>Statistik kunjungan</h2>
      <p className={P}>
        Situs ini menghitung kunjungan lewat Vercel Web Analytics: halaman yang dibuka, tombol yang
        diklik, asal tautan, negara, dan jenis perangkat. Datanya tidak dihubungkan ke akun
        peringkatmu. Untuk mencegah kunjungan palsu, alamat internetmu diubah menjadi kode acak yang
        dihapus sesudah hari berganti. Alamat aslinya tidak disimpan di statistik itu.
      </p>

      <h2 className={H}>Menghapus data</h2>
      <p className={P}>
        Buka{" "}
        <Link href="/masuk" className="text-accent2 underline underline-offset-4">
          halaman akun
        </Link>
        , masuk, lalu pilih Hapus akun peringkat. Nama, skor dan sambungan game langsung terhapus. Akun
        yang diblokir karena curang harus menghapus lewat email.
      </p>

      <h2 className={H}>Kontak</h2>
      <p className={P}>Filemon Matthew, filemonmatthew@gmail.com</p>
    </main>
  );
}
