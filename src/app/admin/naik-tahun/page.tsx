import Link from "@/components/Pautan";
import { pengguna } from "@/lib/akses";
import { boleh } from "@/lib/peranan";
import { keadaanNaik } from "@/lib/tindakan-naik";
import PanelNaik from "./PanelNaik";

export const metadata = { title: "Naik Tahun" };
export const maxDuration = 60;

export default async function NaikTahun() {
  const saya = await pengguna();
  const dibenar = boleh(saya?.peranan ?? null, "urus_guru_kelas");
  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <Link href="/admin" className="text-sm text-slate-500 hover:text-navy-700">← Urus Laman</Link>
      <h1 className="mt-3 text-2xl font-bold text-navy-800">Naik Tahun</h1>
      {dibenar
        ? <PanelNaik k={await keadaanNaik()} />
        : <p className="mt-4 text-base text-slate-600">Halaman ini untuk pentadbir sahaja.</p>}
    </main>
  );
}
