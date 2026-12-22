/**
 * Türkiye'de satılan / bilinen tam elektrikli (BEV) modeller.
 * Kaynak: önceki Bolt sürümündeki katalog. Fiyat, puan ve menzil değerleri
 * doğrulanmadığı için bilerek ALINMADI; yalnızca marka ve model adı var. Klasik hibritler (şarj edilemez) çıkarıldı.
 *
 * Kaynaklı teknik bilgiler ayrı dosyada: src/data/aracDetaylari.ts (yalnızca araç detay sayfasında yüklenir).
 */
export interface Model {
  marka: string;
  ad: string;
}

export interface Marka {
  slug: string;
  ad: string;
}

export const MARKALAR: Marka[] = [
  { slug: "togg", ad: "Togg" },
  { slug: "tesla", ad: "Tesla" },
  { slug: "bmw", ad: "BMW" },
  { slug: "mercedes", ad: "Mercedes" },
  { slug: "hyundai", ad: "Hyundai" },
  { slug: "kia", ad: "Kia" },
  { slug: "byd", ad: "BYD" },
  { slug: "volkswagen", ad: "Volkswagen" },
  { slug: "audi", ad: "Audi" },
  { slug: "volvo", ad: "Volvo" },
  { slug: "peugeot", ad: "Peugeot" },
  { slug: "renault", ad: "Renault" },
  { slug: "ford", ad: "Ford" },
  { slug: "toyota", ad: "Toyota" },
  { slug: "honda", ad: "Honda" },
  { slug: "skoda", ad: "Škoda" },
  { slug: "opel", ad: "Opel" },
  { slug: "citroen", ad: "Citroën" },
  { slug: "mini", ad: "MINI" },
];

export const MODELLER: Model[] = [
  { marka: "togg", ad: "T10X V2 RWD" },
  { marka: "togg", ad: "T10X AWD" },
  { marka: "togg", ad: "T10F" },
  { marka: "tesla", ad: "Model Y Long Range" },
  { marka: "tesla", ad: "Model 3 Highland" },
  { marka: "tesla", ad: "Model S Plaid" },
  { marka: "bmw", ad: "iX xDrive60" },
  { marka: "bmw", ad: "i4 eDrive40" },
  { marka: "bmw", ad: "i5 eDrive40" },
  { marka: "bmw", ad: "iX1 eDrive20" },
  { marka: "mercedes", ad: "EQE 350+" },
  { marka: "mercedes", ad: "EQB 350 4MATIC" },
  { marka: "mercedes", ad: "CLA 200+" },
  { marka: "hyundai", ad: "Ioniq 5 Long Range" },
  { marka: "hyundai", ad: "Ioniq 6" },
  { marka: "hyundai", ad: "Kona Electric" },
  { marka: "hyundai", ad: "Inster" },
  { marka: "kia", ad: "EV6 GT-Line" },
  { marka: "kia", ad: "EV9 Earth" },
  { marka: "kia", ad: "EV3" },
  { marka: "kia", ad: "EV2" },
  { marka: "kia", ad: "Niro EV" },
  { marka: "byd", ad: "Atto 3" },
  { marka: "byd", ad: "Seal" },
  { marka: "byd", ad: "Dolphin" },
  { marka: "byd", ad: "Atto 2" },
  { marka: "byd", ad: "Seal U" },
  { marka: "byd", ad: "Sealion 7" },
  { marka: "volkswagen", ad: "ID.4 Pure" },
  { marka: "volkswagen", ad: "ID.3 Pro S" },
  { marka: "volkswagen", ad: "ID. Buzz Pure" },
  { marka: "audi", ad: "Q8 e-tron 55" },
  { marka: "audi", ad: "Q4 SUV e-tron" },
  { marka: "volvo", ad: "EX30 Twin" },
  { marka: "volvo", ad: "EX90" },
  { marka: "volvo", ad: "EX40" },
  { marka: "volvo", ad: "EX60" },
  { marka: "volvo", ad: "ES90" },
  { marka: "peugeot", ad: "e-2008" },
  { marka: "peugeot", ad: "e-308" },
  { marka: "peugeot", ad: "E-208" },
  { marka: "peugeot", ad: "E-3008" },
  { marka: "renault", ad: "Megane E-Tech" },
  { marka: "renault", ad: "Scenic E-Tech" },
  { marka: "renault", ad: "5 E-Tech" },
  { marka: "ford", ad: "Mustang Mach-E" },
  { marka: "ford", ad: "Puma Gen-E" },
  { marka: "ford", ad: "Explorer 125 kW" },
  { marka: "ford", ad: "Explorer 140 kW" },
  { marka: "ford", ad: "Explorer 250 kW" },
  { marka: "ford", ad: "Capri 125 kW" },
  { marka: "ford", ad: "Capri 140 kW" },
  { marka: "ford", ad: "Capri 250 kW" },
  { marka: "toyota", ad: "bZ4X" },
  { marka: "honda", ad: "e:Ny1" },
  { marka: "skoda", ad: "Elroq" },
  { marka: "skoda", ad: "Enyaq" },
  { marka: "opel", ad: "Frontera Elektrik" },
  { marka: "citroen", ad: "ë-C3" },
  { marka: "mini", ad: "Countryman E" },
];
