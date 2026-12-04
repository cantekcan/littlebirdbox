// Görsel tanımları: public/images altındaki WebP varyantlarıyla birebir eşleşir.
export const IMAGES = {
  hero: { widths: [800, 1200, 1600], ratio: [6, 5] },
  'intro-team': { widths: [480, 800], ratio: [4, 5] },
  'process-wrap': { widths: [480, 800], ratio: [4, 5] },
  'craft-hand': { widths: [640, 960, 1280], ratio: [3, 2] },
  'craft-knit': { widths: [480, 800], ratio: [4, 5] },
};
const PRODUCT_IMG = { widths: [400, 640, 900], ratio: [4, 5] };

export const CATEGORIES = [
  'Tüm Koleksiyon',
  'Yılbaşı Hediyesi',
  'Bayram Hediyesi',
  'Hoş Geldin Seti',
  'Etkinlik Hediyesi',
  'Doğum Günü',
  'Terfi & Kutlama',
  'Müşteri Hediyesi',
];
export const ALL = CATEGORIES[0];

export const PRODUCTS = [
  {
    id: 1, name: 'Kırmızı Kurdele Yılbaşı Kutusu', cat: ['Yılbaşı Hediyesi'], img: 'p-red', tag: 'Öne çıkan',
    note: 'Yıl sonunun klasiği: elle bağlanmış kurdele ve kişiye özel kart.',
    desc: 'Yıl sonu kutlamaları için hazırlanan bu konsept, canlı kırmızı ambalajı ve elle bağlanmış kurdeleleriyle alıcıda ilk bakışta bayram havası yaratır.',
    items: ['Kırmızı hediye kutusu ve elle bağlanmış kurdele', 'Mevsimlik tatlı ya da kuruyemiş seçkisi', 'Kişiye özel yılbaşı kartı', 'Dekoratif süs ve ince ambalaj kâğıdı'],
  },
  {
    id: 2, name: 'Çikolata Atölyesi Kutusu', cat: ['Yılbaşı Hediyesi', 'Bayram Hediyesi'], img: 'p-choco-box',
    note: 'El yapımı çikolata ve tatlı seçkisi, tek tek yerleştirilmiş.',
    desc: 'Tek tek yerleştirilmiş çikolata ve tatlı seçkisiyle zarif bir teşekkür. Yılbaşı ve bayram dönemleri için, her damak tadına hitap eden dengeli bir kutu.',
    items: ['Karışık bonbon çikolata seçkisi', 'Kakao ve fındık bazlı atıştırmalıklar', 'Sunuma uygun karton ayırıcılar', 'Elle yazılmış teşekkür kartı'],
  },
  {
    id: 3, name: 'Işıltılı Ağaç Koleksiyonu', cat: ['Yılbaşı Hediyesi'], img: 'p-ornament', tag: 'Yeni',
    note: 'Süs, mum ve sıcak içecek eşliğinde sıcacık bir kış hissi.',
    desc: 'Çam ağacı süsleri, mum ışığı ve sıcak içecek eşliğinde kış hissini ofise ya da eve taşıyan bir koleksiyon.',
    items: ['El boyaması cam süs', 'Kokulu mum', 'Sıcak içecek karışımı (kahve ya da çay)', 'Işıltılı dolgu ve karşılama kartı'],
  },
  {
    id: 4, name: 'Sakin Akşam Seti', cat: ['Müşteri Hediyesi', 'Terfi & Kutlama', 'Etkinlik Hediyesi'], img: 'p-candle',
    note: 'Mum, doğal dokular ve günü yavaşlatan küçük ritüeller.',
    desc: 'Yoğun bir günün ardından yavaşlamayı hatırlatan; ışık, doku ve koku üzerine kurulu bir set. Müşteri ve yönetici hediyeleri için sakin, zarif bir seçim.',
    items: ['Cam kapta kokulu mum', 'Doğal dokulu küçük örtü ya da yastık kılıfı', 'Bitki çayı seçkisi', 'Kişiye özel not kartı'],
  },
  {
    id: 5, name: 'Şehir Dışı Seyahat Kiti', cat: ['Müşteri Hediyesi', 'Etkinlik Hediyesi'], img: 'p-tote',
    note: 'Kraft çanta içinde, yolculuğa yakışan pratik kişisel bakım.',
    desc: 'Seyahat edenlere, yolda işlerini kolaylaştıran pratik ve şık bir set. Hafif ve taşıması rahat bir çanta içinde sunulur.',
    items: ['Kraft ya da kanvas taşıma çantası', 'Seyahat boy kişisel bakım ürünleri', 'Boyun yastığı ya da uyku bandı', 'Mini not defteri ve kalem'],
  },
  {
    id: 6, name: 'Karşılama Kahve Kutusu', cat: ['Hoş Geldin Seti', 'Etkinlik Hediyesi'], img: 'p-coffee',
    note: 'Yeni ekip arkadaşınıza sıcak bir ilk gün armağanı.',
    desc: 'Yeni katılan ekip arkadaşına ilk gününde verilen sıcak bir karşılama. Kahve molasını küçük bir ritüele çevirir.',
    items: ['Seçilmiş çekirdek ya da filtre kahve', 'Seramik fincan ve alt tabla', 'El yapımı kurabiye', 'Karşılama kartı'],
  },
  {
    id: 7, name: 'Gece Kokteyl Seti', cat: ['Yılbaşı Hediyesi', 'Etkinlik Hediyesi'], img: 'p-whisky',
    note: 'Seçilmiş bardak ve aksesuarlarla evde bar keyfi.',
    desc: 'Yılı kapatan ya da başarıyı kutlayan akşamlar için; sofraya bar keyfini getiren bir set. İçecek bileşenleri alkolsüz seçeneklerle de kurgulanabilir.',
    items: ['Kristal viski tipi bardaklar', 'Bar aksesuarları (karıştırıcı, süzgeç)', 'Aromalı şeker ve garnitür seçkisi', 'Tarif kartı'],
  },
  {
    id: 8, name: 'Bayram Sofrası İkram Kutusu', cat: ['Bayram Hediyesi', 'Müşteri Hediyesi'], img: 'p-choco-dark',
    note: 'Sofralık tatlılar ve bitter çikolata seçkisi.',
    desc: 'Bayram sofralarına yakışan tatlılar ve bitter çikolata seçkisi. Müşterilere ve iş ortaklarına saygı ve sıcaklık taşıyan bir ikram.',
    items: ['Geleneksel lokum ve şekerleme seçkisi', 'Bitter çikolata dilimleri', 'Kuru meyve ve kuruyemiş', 'Bayram tebrik kartı'],
  },
  {
    id: 9, name: 'Minimal Ofis Kiti', cat: ['Hoş Geldin Seti', 'Müşteri Hediyesi', 'Terfi & Kutlama'], img: 'p-notebook',
    note: 'Defter, kalem ve masaya yakışan sade detaylar.',
    desc: 'Masaya yakışan sade bir set. Yeni başlayanlar için ilk gün hediyesi, müşteriler için her gün görülen bir marka hatırası.',
    items: ['Spiral ciltli defter', 'Kaliteli tükenmez kalem', 'Masa düzenleyici ya da kartlık', 'Marka renginde bant ya da kart'],
  },
  {
    id: 10, name: 'Deri Aksesuar Seçkisi', cat: ['Müşteri Hediyesi', 'Terfi & Kutlama'], img: 'p-wallet', tag: 'Premium',
    note: 'Yıllarca kullanılacak, isme özel işlenebilen deri ürünler.',
    desc: 'Yıllarca kullanılacak, isme ya da baş harfe özel işlenebilen deri ürünlerden oluşan zamansız bir seçki.',
    items: ['Deri cüzdan ya da kartlık', 'İsme ya da baş harfe özel işleme', 'Deri anahtarlık', 'Koruyucu kılıf ve özel kutu'],
  },
  {
    id: 11, name: 'Doğum Günü Kıvılcımı', cat: ['Doğum Günü'], img: 'p-cake',
    note: 'Pasta, mum ve küçük sürprizlerle dolu kutlama kutusu.',
    desc: 'Pasta, mum ve küçük sürprizlerle dolu bir kutlama kutusu. Çalışanlara doğum günlerinde değer verildiğini hissettirir.',
    items: ['Mini pasta ya da kurabiye seçkisi', 'Kıvılcım mum ve süs', 'Konfeti ve kutlama detayları', 'Kişiye özel doğum günü kartı'],
  },
  {
    id: 12, name: 'Kadeh Kaldırma Kutusu', cat: ['Etkinlik Hediyesi', 'Terfi & Kutlama'], img: 'p-wine',
    note: 'Başarıyı kutlamak için kadeh seti ve yanında ikramlıklar.',
    desc: 'Başarıyı kutlamak için hazırlanan, ortak bir kadeh kaldırma anına yönelik kutu. Tüm içecek seçenekleri alkolsüz de kurgulanabilir.',
    items: ['Şık kadeh seti', 'Alkolsüz köpüklü içecek ya da şerbet seçkisi', 'Peynir ve kuruyemiş ikramlıkları', 'Kutlama kartı'],
  },
];

// Detay penceresindeki seçenekler (teklif listesine ve forma taşınır)
export const QTY_OPTIONS = ['10–25', '25–100', '100–500', '500+'];
export const EXTRAS = ['Logo ve markalama', 'Kişiye özel kart', 'Özel kutu ve ambalaj', 'Kişiye özel not', 'Çoklu adrese gönderim'];

// İletişim bilgileri: yayına almadan önce gerçek değerlerle değiştirin.
export const CONTACT = {
  email: 'hello@littlebirdbox.com',
  phone: '+90 (212) 000 00 00',
  phoneHref: 'tel:+902120000000',
  city: 'İstanbul, Türkiye',
};

// Sosyal medya: href boş bırakılan hesap sitede gösterilmez.
export const SOCIALS = [
  { key: 'instagram', label: 'Instagram', href: '' },
  { key: 'linkedin', label: 'LinkedIn', href: '' },
];

export const imageSpec =(name) => IMAGES[name] || PRODUCT_IMG;

export const STEPS = [
  { n: '01', title: 'Dinliyoruz', text: 'Markanızı, alıcı kitlenizi ve hediyenin amacını konuşuyoruz. Bütçenize uygun, birbirinden farklı konseptlerle geri dönüyoruz.' },
  { n: '02', title: 'Tasarlıyor, üretiyoruz', text: 'Onayladığınız konsept; ürün seçimi, markalama ve kutu tasarımıyla şekilleniyor. Her aşamada görselini görür, onayınızı verirsiniz.' },
  { n: '03', title: 'Ulaştırıyoruz', text: 'Kutuları tek adrese ya da yüzlerce farklı adrese; kişiye özel notlarla, planladığınız tarihte kapıya bırakıyoruz.' },
];

export const SECTORS = ['Teknoloji', 'Finans', 'Sağlık', 'Perakende', 'Eğitim', 'Mimarlık & Tasarım', 'Hukuk', 'Turizm'];

export const FEATURES = [
  { title: 'Markanıza özel', text: 'Renk, logo ve kart dili kurumunuza göre hazırlanır.' },
  { title: 'Elle paketlenir', text: 'Her kutu tek tek, özenle bir araya getirilir.' },
  { title: 'Toplu ya da tekil', text: 'Tek adrese veya çok sayıda adrese gönderim.' },
];
