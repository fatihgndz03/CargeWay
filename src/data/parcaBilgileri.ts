/**
 * 3D araç incelemesi (/deneme/arac-3d) — parça bilgi kartları.
 * Yalnızca genel çalışma prensibi; araca özel rakam yok (docs/arac-3d-plan.md kuralları).
 * Bu dosya yalnızca deneme sayfasının tembel yüklenen parçasına girer; ana paket büyümez.
 * AZ metinleri yayından önce ana dili AZ olan biri gözden geçirmeli.
 */
import type { Dil } from '../i18n';

export type ParcaAdi = 'batarya' | 'motor' | 'reduktor' | 'inverter' | 'obc' | 'soket' | 'sogutma' | 'kablo';
export type ParcaBilgisi = { ozet: string; maddeler: string[] };

export const PARCA_BILGILERI: Record<Dil, Record<ParcaAdi, ParcaBilgisi>> = {
  tr: {
    batarya: {
      ozet: 'Aracın enerjisini doğru akım (DC) olarak depolar. Çok sayıda lityum iyon hücre modüllere, modüller de tek bir pakete toplanır.',
      maddeler: [
        'Batarya yönetim sistemi (BMS) hücrelerin gerilimini ve sıcaklığını sürekli izler, şarj ve deşarjı güvenli sınırlarda tutar.',
        'Kapasite kWh ile ifade edilir ve menzili belirleyen başlıca etkenlerden biridir.',
        'Birçok elektrikli araçta paket, tabanın altına yerleştirilir; bu da ağırlık merkezini alçaltır.',
      ],
    },
    motor: {
      ozet: 'Elektrik enerjisini tekerlekleri döndüren harekete çevirir. Sabit duran statorun sargılarında oluşan döner manyetik alan, içindeki rotoru döndürür.',
      maddeler: [
        'Yavaşlarken ya da frenlerken jeneratör gibi çalışıp enerjiyi bataryaya geri kazandırabilir (rejeneratif frenleme).',
        'Elektrikli araçlarda yaygın türler kalıcı mıknatıslı senkron motor ve asenkron (indüksiyon) motordur.',
        'Tam torku çok düşük devirden itibaren verebildiği için kalkış hızlı ve sarsıntısızdır.',
      ],
    },
    reduktor: {
      ozet: 'Motorun yüksek devrini tekerleğe uygun devre düşürür, bu sırada torku artırır.',
      maddeler: [
        'Çoğu elektrikli araçta tek oranlıdır; vites değiştirmez.',
        'Genellikle diferansiyeli de içerir; virajda iç ve dış tekerleğin farklı hızda dönmesini sağlar.',
      ],
    },
    inverter: {
      ozet: 'Bataryadaki doğru akımı (DC), motorun ihtiyaç duyduğu alternatif akıma (AC) çevirir.',
      maddeler: [
        'Akımın frekansını ve büyüklüğünü ayarlayarak motorun hızını ve torkunu kontrol eder.',
        'Rejeneratif frenlemede tersini yapar: motorun ürettiği AC’yi bataryaya yüklenebilecek DC’ye çevirir.',
        'Yüksek akımla çalıştığı için genellikle sıvı soğutma hattına bağlıdır.',
      ],
    },
    obc: {
      ozet: 'Evdeki şarj ünitesinden (wallbox) ya da prizden gelen alternatif akımı (AC), bataryanın depolayabileceği doğru akıma (DC) çevirir.',
      maddeler: [
        'AC şarj gücünü bu cihazın kapasitesi sınırlar: wallbox daha güçlü olsa bile araç en fazla OBC’nin izin verdiği gücü çeker.',
        'Bu yüzden wallbox seçerken aracın AC şarj gücüne ve evin elektrik altyapısına (tek faz / üç faz) birlikte bakmak gerekir.',
        'DC hızlı şarjda devre dışı kalır; dönüştürme istasyonun içinde yapılır ve akım doğrudan bataryaya gider.',
      ],
    },
    soket: {
      ozet: 'Şarj kablosunun takıldığı giriştir. Hem AC hem DC şarj buradan yapılır.',
      maddeler: [
        'Türkiye’de ve Avrupa’da AC şarj için Tip 2, DC hızlı şarj için CCS2 (Tip 2’nin altına iki DC pimi eklenmiş hâli) yaygındır.',
        'Kablo takılınca araç ile şarj cihazı haberleşir; şarj başlamadan önce kablo kilitlenir.',
        'Sahnedeki ve karttaki çizim Tip 2 + CCS2 girişinin pim gruplarını satır düzeniyle gösterir; ölçüler temsilidir. Aracınızın soket türünü üreticinin belgesinden doğrulayın.',
      ],
    },
    sogutma: {
      ozet: 'Batarya, motor ve güç elektroniğini verimli ve güvenli çalıştıkları sıcaklık aralığında tutar. Sıvı, pompa ile hat boyunca dolaşır, ısıyı radyatöre taşır.',
      maddeler: [
        'Soğuk havada bataryayı ısıtmak için de kullanılabilir; birçok araçta ısı pompası bu sisteme bağlıdır.',
        'Batarya sıcaklığı DC hızlı şarjda ulaşılabilen şarj gücünü doğrudan etkiler.',
      ],
    },
    kablo: {
      ozet: 'Batarya, inverter, motor, OBC ve şarj soketi arasında yüksek gerilimli enerjiyi taşır.',
      maddeler: [
        'Yüksek gerilim hatları uluslararası uygulamada turuncu renkle işaretlenir; kolayca ayırt edilebilsin diye.',
        'Batarya gerilimi araca göre yüzlerce volt düzeyindedir; bu hatlara yalnızca eğitimli ve yetkili servis personeli müdahale etmelidir.',
      ],
    },
  },
  en: {
    batarya: {
      ozet: 'Stores the car’s energy as direct current (DC). Many lithium-ion cells are grouped into modules, and the modules into a single pack.',
      maddeler: [
        'The battery management system (BMS) continuously monitors cell voltage and temperature and keeps charging and discharging within safe limits.',
        'Capacity is expressed in kWh and is one of the main factors that determine range.',
        'In many electric cars the pack sits under the floor, which lowers the centre of gravity.',
      ],
    },
    motor: {
      ozet: 'Turns electrical energy into the motion that drives the wheels. A rotating magnetic field created in the windings of the stationary stator spins the rotor inside it.',
      maddeler: [
        'When slowing down or braking it can work as a generator and recover energy into the battery (regenerative braking).',
        'Common types in electric cars are permanent-magnet synchronous motors and asynchronous (induction) motors.',
        'Because it delivers full torque from very low speeds, pulling away is quick and smooth.',
      ],
    },
    reduktor: {
      ozet: 'Reduces the motor’s high speed to a speed suitable for the wheels, increasing torque in the process.',
      maddeler: [
        'In most electric cars it has a single ratio and does not shift gears.',
        'It usually includes the differential, which lets the inner and outer wheels turn at different speeds in corners.',
      ],
    },
    inverter: {
      ozet: 'Converts the battery’s direct current (DC) into the alternating current (AC) the motor needs.',
      maddeler: [
        'It controls the motor’s speed and torque by adjusting the frequency and magnitude of the current.',
        'During regenerative braking it works in reverse, converting the AC produced by the motor into DC that can be stored in the battery.',
        'Because it handles high currents, it is usually connected to the liquid coolant circuit.',
      ],
    },
    obc: {
      ozet: 'Converts alternating current (AC) from a home charger (wallbox) or a socket into direct current (DC) that the battery can store.',
      maddeler: [
        'Its capacity limits AC charging power: even with a more powerful wallbox, the car draws no more than the OBC allows.',
        'That is why a wallbox should be chosen with both the car’s AC charging power and the home’s electrical supply (single-phase / three-phase) in mind.',
        'It is bypassed during DC fast charging: the conversion happens inside the charging station and current flows straight to the battery.',
      ],
    },
    soket: {
      ozet: 'The inlet where the charging cable is plugged in. Both AC and DC charging go through it.',
      maddeler: [
        'In Türkiye and Europe, Type 2 is common for AC charging and CCS2 (Type 2 with two DC pins added below) for DC fast charging.',
        'Once the cable is plugged in, the car and the charger communicate, and the cable is locked before charging starts.',
        'The drawing in the scene and on this card shows the pin groups of a Type 2 + CCS2 inlet in their rows; sizes are illustrative. Check your car’s inlet type in the manufacturer’s documents.',
      ],
    },
    sogutma: {
      ozet: 'Keeps the battery, motor and power electronics within the temperature range where they work efficiently and safely. A pump circulates coolant through the circuit, carrying heat to the radiator.',
      maddeler: [
        'It can also be used to warm the battery in cold weather; in many cars a heat pump is connected to this system.',
        'Battery temperature directly affects the charging power that can be reached during DC fast charging.',
      ],
    },
    kablo: {
      ozet: 'Carry high-voltage energy between the battery, inverter, motor, OBC and charging inlet.',
      maddeler: [
        'By international practice, high-voltage lines are marked in orange so they are easy to tell apart.',
        'Battery voltage is in the hundreds of volts depending on the car; only trained, authorised service staff should work on these lines.',
      ],
    },
  },
  az: {
    batarya: {
      ozet: 'Avtomobilin enerjisini sabit cərəyan (DC) kimi saxlayır. Çoxlu litium-ion hüceyrə modullarda, modullar isə vahid blokda birləşdirilir.',
      maddeler: [
        'Batareya idarəetmə sistemi (BMS) hüceyrələrin gərginliyini və temperaturunu daim izləyir, şarj və boşalmanı təhlükəsiz hədlərdə saxlayır.',
        'Tutum kWh ilə ifadə olunur və yürüş məsafəsini müəyyən edən əsas amillərdən biridir.',
        'Bir çox elektromobildə blok döşəmənin altında yerləşir; bu, ağırlıq mərkəzini aşağı salır.',
      ],
    },
    motor: {
      ozet: 'Elektrik enerjisini təkərləri fırladan hərəkətə çevirir. Sabit statorun dolaqlarında yaranan fırlanan maqnit sahəsi içindəki rotoru fırladır.',
      maddeler: [
        'Yavaşlayanda və ya əyləc veriləndə generator kimi işləyib enerjini batareyaya qaytara bilər (rekuperativ əyləc).',
        'Elektromobillərdə geniş yayılmış növlər daimi maqnitli sinxron və asinxron (induksiya) mühərriklərdir.',
        'Tam fırlanma momentini çox aşağı dövrlərdən verə bildiyi üçün tərpənmə sürətli və rəvandır.',
      ],
    },
    reduktor: {
      ozet: 'Mühərrikin yüksək dövrlərini təkər üçün uyğun dövrə endirir və bu zaman fırlanma momentini artırır.',
      maddeler: [
        'Əksər elektromobillərdə tək ötürmə nisbətlidir; sürət dəyişmir.',
        'Adətən diferensialı da özündə birləşdirir; döngədə daxili və xarici təkərin fərqli sürətlə fırlanmasını təmin edir.',
      ],
    },
    inverter: {
      ozet: 'Batareyadakı sabit cərəyanı (DC) mühərrikin ehtiyac duyduğu dəyişən cərəyana (AC) çevirir.',
      maddeler: [
        'Cərəyanın tezliyini və böyüklüyünü tənzimləyərək mühərrikin sürətini və fırlanma momentini idarə edir.',
        'Rekuperativ əyləcdə əksini edir: mühərrikin yaratdığı AC-ni batareyaya yüklənə bilən DC-yə çevirir.',
        'Yüksək cərəyanla işlədiyi üçün adətən maye soyutma xəttinə qoşulur.',
      ],
    },
    obc: {
      ozet: 'Evdəki şarj qurğusundan (wallbox) və ya rozetkadan gələn dəyişən cərəyanı (AC) batareyanın saxlaya biləcəyi sabit cərəyana (DC) çevirir.',
      maddeler: [
        'AC şarj gücünü bu cihazın tutumu məhdudlaşdırır: wallbox daha güclü olsa belə, avtomobil OBC-nin icazə verdiyindən çox güc çəkmir.',
        'Buna görə wallbox seçərkən avtomobilin AC şarj gücünə və evin elektrik şəbəkəsinə (bir faza / üç faza) birlikdə baxmaq lazımdır.',
        'DC sürətli şarjda istifadə olunmur: çevrilmə stansiyanın içində aparılır və cərəyan birbaşa batareyaya gedir.',
      ],
    },
    soket: {
      ozet: 'Şarj kabelinin taxıldığı girişdir. Həm AC, həm də DC şarj buradan aparılır.',
      maddeler: [
        'Türkiyədə və Avropada AC şarj üçün Tip 2, DC sürətli şarj üçün CCS2 (Tip 2-nin altına iki DC pini əlavə olunmuş variantı) geniş yayılıb.',
        'Kabel taxılanda avtomobil və şarj cihazı əlaqə qurur; şarj başlamazdan əvvəl kabel kilidlənir.',
        'Səhnədəki və kartdakı təsvir Tip 2 + CCS2 girişinin kontakt qruplarını sıra düzülüşü ilə göstərir; ölçülər təxminidir. Avtomobilinizin yuva növünü istehsalçının sənədindən yoxlayın.',
      ],
    },
    sogutma: {
      ozet: 'Batareyanı, mühərriki və güc elektronikasını səmərəli və təhlükəsiz işlədikləri temperatur aralığında saxlayır. Maye nasosla xətt boyunca dövr edir və istiliyi radiatora daşıyır.',
      maddeler: [
        'Soyuq havada batareyanı qızdırmaq üçün də istifadə oluna bilər; bir çox avtomobildə istilik nasosu bu sistemə qoşulur.',
        'Batareyanın temperaturu DC sürətli şarjda əldə edilə bilən şarj gücünə birbaşa təsir edir.',
      ],
    },
    kablo: {
      ozet: 'Batareya, invertor, mühərrik, OBC və şarj yuvası arasında yüksək gərginlikli enerjini daşıyır.',
      maddeler: [
        'Beynəlxalq təcrübədə yüksək gərginlik xətləri asan seçilsin deyə narıncı rənglə işarələnir.',
        'Batareyanın gərginliyi avtomobildən asılı olaraq yüzlərlə volt səviyyəsindədir; bu xətlərə yalnız təlim keçmiş, səlahiyyətli servis işçiləri müdaxilə etməlidir.',
      ],
    },
  },
};

/**
 * Adım 6 — enerji akışı kartları (sürüş, geri kazanım [adım 24], AC şarj, DC hızlı şarj). Genel prensip; araca özel güç
 * ya da süre yok. Animasyondaki hız/yoğunluk farkı yalnızca görsel karşılaştırmadır.
 */
export type AkisAdi = 'surus' | 'geri' | 'ac' | 'dc';
export type AkisBilgisi = { baslik: string; adimlar: string[]; not: string };

export const AKIS_BILGILERI: Record<Dil, Record<AkisAdi, AkisBilgisi>> = {
  tr: {
    surus: {
      baslik: 'Sürüş: enerji bataryadan tekerleğe',
      adimlar: [
        'Batarya, depoladığı enerjiyi doğru akım (DC) olarak verir.',
        'İnverter DC’yi motorun ihtiyaç duyduğu alternatif akıma (AC) çevirir; akımın frekansıyla motorun hızını, büyüklüğüyle torkunu ayarlar.',
        'Statordaki döner manyetik alan rotoru döndürür; redüktör devri düşürüp torku artırır, aks milleri tekerlekleri çevirir.',
        'Yavaşlarken akış tersine dönebilir: motor jeneratör gibi çalışır, inverter üretilen AC’yi DC’ye çevirip bataryaya geri yükler (rejeneratif frenleme).',
      ],
      not: 'Çift motorlu araçlarda her aksta ayrı bir inverter ve motor bulunur.',
    },
    geri: {
      baslik: 'Geri kazanım: yavaşlarken enerji bataryaya döner',
      adimlar: [
        'Sürücü gaz pedalını bırakınca ya da frene basınca, dönen tekerlekler aks milleri ve redüktör üzerinden motoru çevirmeye devam eder.',
        'Motor bu sırada jeneratör gibi çalışır ve alternatif akım (AC) üretir; aracı yavaşlatan kuvvet de buradan gelir.',
        'İnverter bu AC’yi doğru akıma (DC) çevirir ve bataryaya yükler (rejeneratif frenleme).',
        'Ne kadar enerjinin geri kazanılacağını araç belirler: batarya çok doluysa ya da soğuksa geri kazanım azalabilir; sert frenlemede klasik (sürtünmeli) frenler de devreye girer.',
      ],
      not: 'Yavaşlama ve şeridin yükselmesi temsilidir; geri kazanılan enerji araca, hıza ve yola göre değişir ve harcananın tamamı geri alınamaz.',
    },
    ac: {
      baslik: 'AC şarj: ev ya da iş yerindeki şarj ünitesi',
      adimlar: [
        'Ev tipi şarj ünitesi (wallbox), evin elektrik panosundan genellikle kendi sigortası ve kaçak akım koruması olan ayrı bir hatla beslenir; gelen alternatif akımı (AC) güvenli biçimde araca iletir, akımı kendisi dönüştürmez.',
        'Akım soketten araç içi şarj cihazına (OBC) gider.',
        'OBC, AC’yi bataryanın depolayabileceği doğru akıma (DC) çevirir ve bataryaya yükler.',
        'Şarj gücünü; wallbox’ın gücü, evin elektrik altyapısı (tek faz / üç faz) ve aracın OBC kapasitesinden en düşük olanı belirler.',
      ],
      not: 'Gece boyunca evde şarj için yaygın yöntemdir; wallbox seçerken aracın AC şarj gücüne bakmak gerekir. Hattın kablo kesitini ve koruma elemanlarını, kurulumu yapan yetkili elektrikçi evin tesisatına göre belirler. Modüllerin üstündeki parlak şerit doluluğu gösterir: paketteki modüller aynı anda dolar; hız temsilidir.',
    },
    dc: {
      baslik: 'DC hızlı şarj: istasyon',
      adimlar: [
        'Hızlı şarj istasyonu, şebekeden aldığı AC’yi kendi içindeki güçlü dönüştürücülerle doğru akıma (DC) çevirir.',
        'Doğru akım soketin DC pimlerinden araca girer.',
        'Araç içi şarj cihazı (OBC) devre dışı kalır; akım doğrudan bataryaya gider. Bu yüzden DC şarj, AC şarjdan çok daha yüksek güçlere çıkabilir.',
        'Araç ile istasyon sürekli haberleşir; batarya yönetim sistemi gücü bataryanın doluluğuna ve sıcaklığına göre ayarlar, batarya doldukça güç genellikle düşer.',
      ],
      not: 'Animasyondaki yoğunluk farkı yalnızca karşılaştırma içindir; gerçek şarj gücü araca ve istasyona göre değişir. Modüllerin üstündeki şerit doluluğu gösterir; sona doğru yavaşlaması, gücün batarya doldukça düşmesini anlatır.',
    },
  },
  en: {
    surus: {
      baslik: 'Driving: energy from battery to wheels',
      adimlar: [
        'The battery supplies its stored energy as direct current (DC).',
        'The inverter converts DC into the alternating current (AC) the motor needs; the frequency of the current sets motor speed and its magnitude sets torque.',
        'The rotating magnetic field in the stator turns the rotor; the reduction gear lowers the speed and raises torque, and the drive shafts turn the wheels.',
        'When slowing down the flow can reverse: the motor acts as a generator and the inverter converts the AC it produces back into DC for the battery (regenerative braking).',
      ],
      not: 'Dual-motor cars have a separate inverter and motor on each axle.',
    },
    geri: {
      baslik: 'Regeneration: energy returns to the battery when slowing down',
      adimlar: [
        'When the driver lifts off the accelerator or brakes, the turning wheels keep driving the motor through the drive shafts and reduction gear.',
        'The motor now works as a generator and produces alternating current (AC); this is also what slows the car down.',
        'The inverter converts this AC into direct current (DC) and charges the battery (regenerative braking).',
        'The car decides how much energy is recovered: if the battery is very full or cold, regeneration may be reduced; under hard braking the conventional (friction) brakes also work.',
      ],
      not: 'The slowing down and the rising strip are representative; the energy recovered depends on the car, speed and road, and never all of what was used.',
    },
    ac: {
      baslik: 'AC charging: a charger at home or work',
      adimlar: [
        'A home charger (wallbox) is usually fed from the home’s electrical panel by a separate circuit with its own breaker and residual-current protection; it safely passes the alternating current (AC) to the car and does not convert it itself.',
        'The current flows from the inlet to the on-board charger (OBC).',
        'The OBC converts AC into direct current (DC) that the battery can store and charges the battery.',
        'Charging power is set by the lowest of the wallbox’s rating, the home’s electrical supply (single / three phase) and the car’s OBC capacity.',
      ],
      not: 'This is the usual way to charge overnight at home; when choosing a wallbox, check the car’s AC charging power. The cable size and protective devices of the circuit are chosen by the licensed electrician doing the installation, based on the home’s wiring. The bright strip on the modules shows the charge level: all modules in the pack charge at the same time; the speed is representative.',
    },
    dc: {
      baslik: 'DC fast charging: a charging station',
      adimlar: [
        'A fast-charging station converts AC from the grid into direct current (DC) with powerful converters inside the station.',
        'Direct current enters the car through the DC pins of the inlet.',
        'The on-board charger (OBC) is bypassed and the current goes straight to the battery. That is why DC charging can reach much higher power than AC charging.',
        'The car and station communicate continuously; the battery management system adjusts power to the battery’s state of charge and temperature, and power usually drops as the battery fills.',
      ],
      not: 'The difference in density in the animation is only for comparison; actual charging power depends on the car and the station. The strip on the modules shows the charge level; it slows towards the end because power drops as the battery fills.',
    },
  },
  az: {
    surus: {
      baslik: 'Sürüş: enerji batareyadan təkərə',
      adimlar: [
        'Batareya topladığı enerjini sabit cərəyan (DC) kimi verir.',
        'İnverter DC-ni mühərrikin ehtiyac duyduğu dəyişən cərəyana (AC) çevirir; cərəyanın tezliyi ilə mühərrikin sürətini, böyüklüyü ilə fırlanma momentini tənzimləyir.',
        'Statordakı fırlanan maqnit sahəsi rotoru fırladır; reduktor dövrləri azaldıb momenti artırır, yarımoxlar təkərləri fırladır.',
        'Yavaşlayanda axın tərsinə dönə bilər: mühərrik generator kimi işləyir, inverter yaranan AC-ni DC-yə çevirib batareyaya qaytarır (rekuperativ əyləc).',
      ],
      not: 'İki mühərrikli avtomobillərdə hər oxda ayrıca inverter və mühərrik olur.',
    },
    geri: {
      baslik: 'Rekuperasiya: yavaşlayanda enerji batareyaya qayıdır',
      adimlar: [
        'Sürücü qaz pedalını buraxanda və ya əyləcə basanda fırlanan təkərlər yarımoxlar və reduktor vasitəsilə mühərriki fırlatmağa davam edir.',
        'Mühərrik bu zaman generator kimi işləyir və dəyişən cərəyan (AC) yaradır; avtomobili yavaşladan qüvvə də buradan gəlir.',
        'İnverter bu AC-ni sabit cərəyana (DC) çevirib batareyanı doldurur (rekuperativ əyləc).',
        'Nə qədər enerjinin geri qazanılacağını avtomobil müəyyən edir: batareya çox dolu və ya soyuq olanda rekuperasiya azala bilər; sərt əyləcdə adi (sürtünmə) əyləclər də işə düşür.',
      ],
      not: 'Yavaşlama və zolağın qalxması təmsilidir; geri qazanılan enerji avtomobildən, sürətdən və yoldan asılıdır, sərf olunanın hamısı geri qayıtmır.',
    },
    ac: {
      baslik: 'AC şarj: evdə və ya iş yerində şarj qurğusu',
      adimlar: [
        'Ev tipli şarj qurğusu (wallbox) adətən evin elektrik lövhəsindən öz avtomatı və sızma cərəyanı qoruması olan ayrıca xətlə qidalanır; gələn dəyişən cərəyanı (AC) təhlükəsiz şəkildə avtomobilə ötürür, cərəyanı özü çevirmir.',
        'Cərəyan yuvadan avtomobildaxili şarj cihazına (OBC) gedir.',
        'OBC AC-ni batareyanın saxlaya biləcəyi sabit cərəyana (DC) çevirib batareyanı doldurur.',
        'Şarj gücünü wallbox-un gücü, evin elektrik təchizatı (bir faza / üç faza) və avtomobilin OBC tutumundan ən aşağı olanı müəyyən edir.',
      ],
      not: 'Gecə evdə şarj üçün geniş yayılmış üsuldur; wallbox seçərkən avtomobilin AC şarj gücünə baxmaq lazımdır. Xəttin kabel kəsiyini və qoruyucu elementlərini quraşdırmanı aparan səlahiyyətli elektrik ustası evin elektrik şəbəkəsinə görə müəyyən edir. Modulların üstündəki parlaq zolaq dolumu göstərir: paketdəki modullar eyni anda dolur; sürət təmsilidir.',
    },
    dc: {
      baslik: 'DC sürətli şarj: stansiya',
      adimlar: [
        'Sürətli şarj stansiyası şəbəkədən aldığı AC-ni öz daxilindəki güclü çeviricilərlə sabit cərəyana (DC) çevirir.',
        'Sabit cərəyan yuvanın DC kontaktlarından avtomobilə daxil olur.',
        'Avtomobildaxili şarj cihazı (OBC) işə qoşulmur; cərəyan birbaşa batareyaya gedir. Buna görə DC şarj AC şarjdan xeyli yüksək güclərə çata bilir.',
        'Avtomobil və stansiya daim əlaqədə olur; batareyanın idarəetmə sistemi gücü batareyanın dolma səviyyəsinə və temperaturuna görə tənzimləyir, batareya doldıqca güc adətən azalır.',
      ],
      not: 'Animasiyadakı sıxlıq fərqi yalnız müqayisə üçündür; real şarj gücü avtomobildən və stansiyadan asılıdır. Modulların üstündəki zolaq dolumu göstərir; sona doğru yavaşlaması gücün batareya doldukca azalmasını göstərir.',
    },
  },
};

/** Adım 7 — yerleşim varyantlarının kısa açıklaması (genel; belirli bir modeli anlatmaz). */
export type CekisAdi = 'arka' | 'on' | 'dortCeker';
export const CEKIS_BILGILERI: Record<Dil, Record<CekisAdi, string>> = {
  tr: {
    arka: 'Tek motor arka aksta: motor, redüktör ve inverter arka tekerlekleri çevirir.',
    on: 'Tek motor ön aksta: tahrik ünitesi ön tekerlekleri çevirir; arka aks yalnızca taşır.',
    dortCeker:
      'Her aksta bir tahrik ünitesi: dört tekerlek de çekiş alır. Ön ve arka motorun türü ya da gücü farklı olabilir; bazı araçlar az yükte motorlardan birini boşta bırakır.',
  },
  en: {
    arka: 'Single motor on the rear axle: the motor, reduction gear and inverter drive the rear wheels.',
    on: 'Single motor on the front axle: the drive unit turns the front wheels; the rear axle only carries load.',
    dortCeker:
      'One drive unit on each axle: all four wheels are driven. The front and rear motors may differ in type or power; some cars let one motor idle under light load.',
  },
  az: {
    arka: 'Tək mühərrik arxa oxda: mühərrik, reduktor və inverter arxa təkərləri fırladır.',
    on: 'Tək mühərrik ön oxda: ötürücü qurğu ön təkərləri fırladır; arxa ox yalnız yük daşıyır.',
    dortCeker:
      'Hər oxda bir ötürücü qurğu: dörd təkər də dartı alır. Ön və arxa mühərrikin növü və ya gücü fərqli ola bilər; bəzi avtomobillər az yükdə mühərriklərdən birini boşda saxlayır.',
  },
};

/**
 * Adım 19 — şarj girişinin pim grupları (Tip 2 / IEC 62196-2 ve CCS2 / Combo 2, IEC 62196-3).
 * Satır düzeni: en üstte iki küçük sinyal pimi (PP, CP); ortada üç pim — ortadaki koruyucu
 * toprak (PE), yanlardakiler güç; altta iki güç pimi; CCS2'de tabanda iki ek DC pimi.
 * DC şarjda üst bölümden yalnızca PE, CP ve PP kullanılır.
 */
export type PimGrubu = 'sinyal' | 'pe' | 'ac' | 'dc';
export type SoketPimMetinleri = {
  baslik: string;
  sekilAdi: string;
  gruplar: Record<PimGrubu, string>;
  kullanilan: string;
  kullanilmayan: string;
  not: Record<'genel' | 'ac' | 'dc', string>;
};
export const SOKET_PIM_METINLERI: Record<Dil, SoketPimMetinleri> = {
  tr: {
    baslik: 'Soketin pimleri',
    sekilAdi: 'Tip 2 + CCS2 şarj girişi, önden temsili çizim',
    gruplar: {
      sinyal: 'Sinyal (PP, CP): kablonun takılı olduğunu ve izin verilen akımı bildirir',
      pe: 'Koruyucu toprak (PE)',
      ac: 'AC güç: fazlar ve nötr (L1, L2, L3, N)',
      dc: 'DC güç (DC+, DC−): yalnızca CCS2 bölümü',
    },
    kullanilan: 'bu şarjda kullanılır',
    kullanilmayan: 'bu şarjda kullanılmaz',
    not: {
      genel: 'Pim grupları satır düzeniyle gösterilir; L1, L2, L3 ve N’nin tek tek yeri ayrıca işaretlenmemiştir.',
      ac: 'Tek fazlı şarjda dört AC piminden yalnızca bir faz ve nötr kullanılır; üç fazlıda dördü de.',
      dc: 'DC şarjda üstteki AC güç pimleri boşta kalır; koruyucu toprak ve sinyal pimleri yine kullanılır.',
    },
  },
  en: {
    baslik: 'Inlet pins',
    sekilAdi: 'Type 2 + CCS2 charging inlet, illustrative front view',
    gruplar: {
      sinyal: 'Signal (PP, CP): reports that the cable is plugged in and the current allowed',
      pe: 'Protective earth (PE)',
      ac: 'AC power: phases and neutral (L1, L2, L3, N)',
      dc: 'DC power (DC+, DC−): CCS2 section only',
    },
    kullanilan: 'used in this charge',
    kullanilmayan: 'not used in this charge',
    not: {
      genel: 'Pin groups are shown by row; the individual positions of L1, L2, L3 and N are not marked.',
      ac: 'Single-phase charging uses only one phase and neutral of the four AC pins; three-phase uses all four.',
      dc: 'In DC charging the upper AC power pins stay idle; the protective earth and signal pins are still used.',
    },
  },
  az: {
    baslik: 'Yuvanın kontaktları',
    sekilAdi: 'Tip 2 + CCS2 şarj girişi, öndən təxmini təsvir',
    gruplar: {
      sinyal: 'Siqnal (PP, CP): kabelin taxıldığını və icazə verilən cərəyanı bildirir',
      pe: 'Qoruyucu torpaqlama (PE)',
      ac: 'AC güc: fazalar və neytral (L1, L2, L3, N)',
      dc: 'DC güc (DC+, DC−): yalnız CCS2 hissəsi',
    },
    kullanilan: 'bu şarjda istifadə olunur',
    kullanilmayan: 'bu şarjda istifadə olunmur',
    not: {
      genel: 'Kontakt qrupları sıra düzülüşü ilə göstərilir; L1, L2, L3 və N-in ayrı-ayrı yeri qeyd olunmayıb.',
      ac: 'Tək fazalı şarjda dörd AC kontaktından yalnız bir faza və neytral istifadə olunur; üç fazalıda dördü də.',
      dc: 'DC şarjda yuxarıdakı AC güc kontaktları boş qalır; qoruyucu torpaqlama və siqnal kontaktları yenə istifadə olunur.',
    },
  },
};
