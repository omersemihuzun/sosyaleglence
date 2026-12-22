/** "Bunu mu O mu?" anket API'si istemci çağrıları. İstatistik altyapısı kapalıysa ya da hata olursa null. */
export type AnketSayilari = { a: number; b: number };
export type AnketTarafi = "a" | "b";

const sayilar = (data: { enabled?: boolean; a?: number; b?: number } | null): AnketSayilari | null =>
  data?.enabled ? { a: Number(data.a ?? 0), b: Number(data.b ?? 0) } : null;

/** Oy ver; degistir: fikrini değiştir (öbür taraftan bir oy düşer). */
export async function anketOyuGonder(
  id: string,
  choice: AnketTarafi,
  degistir: boolean,
): Promise<AnketSayilari | null> {
  try {
    const res = await fetch("/api/anket", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(degistir ? { id, choice, degistir: true } : { id, choice }),
    });
    return sayilar(res.ok ? await res.json() : null);
  } catch {
    return null;
  }
}

/** Oy vermeden güncel dağılımı oku (daha önce oy verilmiş soruya geri dönüldüğünde). */
export async function anketSayilari(id: string): Promise<AnketSayilari | null> {
  try {
    const res = await fetch(`/api/anket?id=${encodeURIComponent(id)}`);
    return sayilar(res.ok ? await res.json() : null);
  } catch {
    return null;
  }
}
