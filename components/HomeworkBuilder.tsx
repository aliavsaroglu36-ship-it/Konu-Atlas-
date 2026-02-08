
import React, { useState, useEffect, useRef } from 'react';
import { Student, Homework, HomeworkRow } from '../types';

interface HomeworkBuilderProps {
  student: Student;
  onSave: (homework: Partial<Homework>) => void;
  initialData?: Homework;
}

const DERS_IKONLARI: any = { "Matematik": "📐", "Geometri": "📏", "Fizik": "⚛️", "Kimya": "🧪", "Biyoloji": "🧬", "Türkçe": "📚", "Tarih": "📜", "Coğrafya": "🌍", "Edebiyat": "🖋️", "Türk Dili ve Edebiyatı": "📖", "Din Kültürü ve Ahlak Bilgisi": "🕌", "Felsefe": "🤔", "İngilizce": "🇬🇧", "Almanca": "🇩🇪", "Astronomi ve Uzay Bilimleri": "🪐" };
const GEOMETRI = ["Doğruda Açılar", "Üçgende Açılar", "Özel Üçgenler", "Dik Üçgen", "İkizkenar Üçgen", "Eşkenar Üçgen", "Açıortay", "Kenarortay", "Eşlik ve Benzerlik", "Üçgende Alan", "Üçgende Benzerlik", "Açı Kenar Bağıntıları", "Çokgenler", "Özel Dörtgenler", "Dörtgenler", "Deltoid", "Paralelkenar", "Eşkenar Dörtgen", "Dikdörtgen", "Kare", "Yamuk", "Çember ve Daire", "Çemberde Açı", "Çemberde Uzunluk", "Dairede Çevre ve Alan", "Analitik Geometri", "Noktanın Analitiği", "Doğrunun Analitiği", "Dönüşüm Geometrisi", "Çemberin Analitiği", "Katı Cisimler", "Prizmalar", "Küp", "Silindir", "Piramit", "Koni", "Küre", "Geometri Genel Tekrar"];
const TARİH_ORTAK = ["Tarih ve Zaman", "İnsanlığın İlk Dönemleri", "İlk ve Orta Çağlarda Türk Dünyası", "İslam Medeniyetinin Doğuşu ve İlk İslam Devletleri", "Türklerin İslamiyet’i Kabulü ve İlk Türk İslam Devletleri", "Orta Çağ’da Dünya", "Selçuklu Türkiyesi", "Osmanlı Siyaseti", "Devletleşme Sürecinde Savaşçılar", "Beylikten Devlete Osmanlı Medeniyeti", "Dünya Gücü Osmanlı", "Sultan ve Osmanlı Merkez Teşkilatı", "Klasik Çağda Osmanlı Toplum Düzeni", "Değişen Dünya Dengeleri", "Değişim Çağında Avrupa ve Osmanlı", "Uluslararası İlişkilerde Denge Stratejisi", "Devrimler Çağında Devlet-Toplum", "Sermaye ve Emek", "XIX. ve XX. Yüzyılda Gündelik Hayat", "XX. Yüzyıl Başlarında Osmanlı ve Dünya", "Milli Mücadele", "Atatürkçülük ve Türk İnkılabı", "Tarih Genel Tekrar"];

const ALL_DATA: any = {
  "TYT": {
    "Türkçe": ["Sözcükte Anlam", "Söz Yorumu", "Deyim ve Atasözü", "Cümlede Anlam", "Paragraf", "Paragrafta Yapı", "Paragrafta Konu-Ana Düşünce", "Paragrafta Yardımcı Düşünce", "Ses Bilgisi", "Yazım Kuralları", "Noktalama İşaretleri", "Sözcükte Yapı/Ekler", "İsimler", "Zamirler", "Sıfatlar", "Zarflar", "Edat – Bağlaç – Ünlem", "Fiiller", "Ek Fiil", "Fiilimsi", "Fiilde Çatı", "Cümlenin Ögeleri", "Cümle Türleri", "Anlatım Bozukluğu", "Dil Bilgisi Genel Tekrar"],
    "Matematik": ["Temel Kavramlar", "Sayı Basamakları", "Bölme ve Bölünebilme", "Ebob-Ekok", "Rasyonel Sayılar", "Basit Eşitsizlikler", "Mutlak Değer", "Üslü Sayılar", "Köklü Sayılar", "Çarpanlara Ayırma", "Problemler", "Sayı Problemleri", "Kesir Problemleri", "Yaş Problemleri", "Hareket Hız Problemleri", "İşçi Emek Problemleri", "Yüzde Problemleri", "Kar Zarar Problemleri", "Karışım Problemleri", "Grafik Problemleri", "Rutin Olmayan Problemler", "Kümeler", "Mantık", "Fonksiyonlar", "Polinomlar", "2.Dereceden Denklemler", "Permütasyon ve Kombinasyon", "Olasılık", "Veri – İstatistik", "Matematik Genel Tekrar"],
    "Geometri": GEOMETRI,
    "Fizik": ["Fizik Bilimine Giriş", "Madde ve Özellikleri", "Basınç", "Kaldırma Kuvveti", "Isı ve Sıcaklık", "Hareket", "Kuvvet", "İş-Güç-Enerji", "Elektrik", "Manyetizma", "Dalgalar", "Optik", "Fizik Genel Tekrar"],
    "Kimya": ["Kimya Bilimi", "Atom ve Periyodik Sistem", "Kimyasal Türler Arası Etkileşimler", "Maddenin Halleri", "Doğa ve Kimya", "Kimyanın Temel Kanunları", "Mol", "Kimyasal Hesaplamalar", "Karışımlar", "Asit, Baz ve Tuz", "Kimya Her Yerde", "Kimya Genel Tekrar"],
    "Biyoloji": ["Canlıların Ortak Özellikleri", "Canlıların Temel Bileşenleri", "Hücre ve Organeller", "Madde Geçişleri", "Canlıların Sınıflandırılması", "Hücrede Bölünme – Üreme", "Kalıtım", "Ekosistem", "Biyoloji Genel Tekrar"],
    "Tarih": TARİH_ORTAK,
    "Coğrafya": ["Doğa ve İnsan", "Dünya’nın Şekli ve Hareketleri", "Coğrafi Konum", "Harita Bilgisi", "İklimler", "Basınç ve Rüzgarlar", "Atmosfer ve Sıcaklık", "Nem, Yağış ve Buharlaşma", "İç Kuvvetler", "Dış Kuvvetler", "Su – Toprak ve Bitkiler", "Nüfus", "Göç", "Yerleşme", "Türkiye’nin Yer Şekilleri", "Ekonomik Faaliyetler", "Bölgeler", "Uluslararası Ulaşım Hatları", "Çevre ve Toplum", "Doğal Afetler", "Coğrafya Genel Tekrar"]
  },
  "AYT": {
    "Matematik": ["Fonksiyonlar", "Polinomlar", "2.Dereceden Denklemler", "Permütasyon ve Kombinasyon", "Binom ve Olasılık", "Karmaşık Sayılar", "2.Dereceden Eşitsizlikler", "Parabol", "Trigonometri", "Logaritma", "Diziler", "Limit", "Türev", "İntegral", "AYT Matematik Genel Tekrar"],
    "Geometri": GEOMETRI,
    "Edebiyat": ["Anlam Bilgisi", "Dil Bilgisi", "Güzel Sanatlar ve Edebiyat", "Metinlerin Sınıflandırılması", "Şiir Bilgisi", "Edebi Sanatlar", "Türk Edebiyatı Dönemleri", "İslamiyet Öncesi ve Geçiş Dönemi", "Halk Edebiyatı", "Divan Edebiyatı", "Tanzimat Edebiyatı", "Servet-i Fünun Edebiyatı", "Fecr-i Ati Edebiyatı", "Milli Edebiyat", "Cumhuriyet Dönemi Edebiyatı", "Edebiyat Akımları", "Dünya Edebiyatı", "Edebiyat Genel Tekrar"],
    "Fizik": ["Vektörler", "Kuvvet, Tork ve Denge", "Kütle Merkezi", "Basit Makineler", "Hareket", "Newton’un Hareket Yasaları", "İş, Güç ve Enerji II", "Atışlar", "İtme ve Momentum", "Elektrik Alan ve Potansiyel", "Paralel Levhalar ve Sığa", "Manyetik Alan ve Manyetik Kuvvet", "İndüksiyon, Alternatif Akım ve Transformatörler", "Çembersel Hareket", "Dönme, Yuvarlanma ve Açısal Momentum", "Kütle Çekim ve Kepler Yasaları", "Basit Harmonik Hareket", "Dalga Mekaniği ve Elektromanyetik Dalgalar", "Atom Modelleri", "Büyük Patlama ve Parçacık Fiziği", "Radyoaktivite", "Özel Görelilik", "Kara Cisim Işıması", "Fotoelektrik Olay ve Compton Olayı", "Modern Fiziğin Teknolojideki Uygulamaları", "Fizik Genel Tekrar"],
    "Kimya": ["Modern Atom Teorisi", "Gazlar", "Sıvı Çözeltiler", "Kimyasal Tepkimelerde Enerji", "Kimyasal Tepkimelerde Hız", "Kimyasal Tepkimelerde Denge", "Asit-Baz Dengesi", "Çözünürlük Dengesi", "Kimya ve Elektrik", "Karbon Kimyasına Giriş", "Organik Kimya", "Kimya Genel Tekrar"],
    "Biyoloji": ["Sinir Sistemi", "Endokrin Sistem ve Hormonlar", "Duyu Organları", "Destek ve Hareket Sistemi", "Sindirim Sistemi", "Dolaşım ve Bağışıklık Sistemi", "Solunum Sistemi", "Üriner Sistem (Boşaltım Sistemi)", "Üreme Sistemi ve Embriyonik Gelişim", "Sistemler Genel Tekrar", "Komünite Ekolojisi", "Popülasyon Ekolojisi", "Genden Proteine", "Nükleik Asitler", "Genetik Şifre ve Protein Sentezi", "Canlılarda Enerji Dönüşümleri", "Canlılık ve Enerji", "Fotosentez", "Kemosentez", "Hücresel Solunum", "Bitki Biyolojisi", "Canlılar ve Çevre", "Biyoloji Genel Tekrar"],
    "Tarih": TARİH_ORTAK,
    "Coğrafya": ["Ekosistem", "Biyoçeşitlilik", "Biyomlar", "Ekosistemin Unsurları", "Enerji Akışı ve Madde Döngüsü", "Ekstrem Doğa Olayları", "Küresel İklim Değişimi", "Nüfus Politikaları", "Türkiye’de Nüfus ve Yerleşme", "Ekonomik Faaliyetler ve Doğal Kaynaklar", "Göç ve Şehirleşme", "Türkiye Ekonomisi", "Türkiye’nin Ekonomi Politikaları", "Türkiye Ekonomisinin Sektörel Dağılımı", "Türkiye’de Tarım", "Türkiye’de Hayvancılık", "Türkiye’de Madenler ve Enerji Kaynakları", "Türkiye’de Sanayi", "Türkiye’de Ulaşım", "Türkiye’de Ticaret ve Turizm", "Geçmişten Geleceğe Şehir ve Ekonomi", "Türkiye’nin İşlevsel Bölgeleri ve Kalkınma Projeleri", "Hizmet Sektörünün Ekonomideki Yeri", "Küresel Ticaret", "Bölgeler ve Ülkeler", "İlk Uygarlıklar", "Kültür Bölgeleri ve Türk Kültürü", "Sanayileşme Süreci: Almanya", "Tarım ve Ekonomi İlişkisi Fransa – Somali", "Ülkeler Arası Etkileşim", "Jeopolitik Konum", "Çatışma Bölgeleri", "Küresel ve Bölgesel Örgütler", "Çevre ve Toplum", "Çevre Sorunları ve Türleri", "Madenler ve Enerji Kaynaklarının Çevreye Etkisi", "Doğal Kaynakların Sürdürülebilir Kullanımı", "Ekolojik Ayak İzi", "Doğal Çevrenin Sınırlılığı", "Çevre Politikaları", "Çevresel Örgütler", "Çevre Anlaşmaları", "Doğal Afetler", "Coğrafya Genel Tekrar"]
  },
  "9": {
    "Matematik": ["Sayılar", "Üslü ve Köklü Sayılar", "Gerçek Sayı Aralıkları", "Sayı Kümeleri", "Nicelikler ve Değişimler", "İki Kare Farkı", "Doğrusal Fonksiyonlar", "Algoritma Temelli Problemler", "Mantık Bağlaçları", "Geometri", "Geometrik Dönüşümler", "Üçgenlerde Eşlik ve Benzerlik", "İstatistiksel Araştırma", "Deneysel ve Teorik Olasılık", "Üçgende Açı ve Kenar"],
    "Fizik": ["Fizik Bilimi", "Alt Dallar", "Fizik Bilimine Yön Verenler", "Kuvvet ve Hareket", "Temel ve Türetilmiş Nicelikler", "Skaler ve Vektörel Nicelikler", "Doğadaki Temel Kuvvetler", "Hareket Türleri", "Basınç", "Kaldırma Kuvveti", "Bernoulli İlkesi", "Enerji", "Isı ve Sıcaklık", "Hâl Değişimi", "Isıl Denge"],
    "Kimya": ["Kimya Hayattır", "Atom Teorileri", "Elektron Dizilimi", "Periyodik Özellikler", "Etkileşimler", "Metalik Bağ", "İyonik Bağ", "Kovalent Bağ", "Lewis Nokta Yapısı", "Molekül Polarlığı", "Bileşiklerin Adlandırılması", "Sıvılar ve Özellikleri"],
    "Biyoloji": ["Biyolojinin Önemi", "Bilim Etiği", "Canlıların Ortak Özellikleri", "Canlıların Çeşitliliği", "Biyoçeşitlilik", "Hücre", "Hücre Zarından Madde Geçişleri", "Organizasyon"],
    "Tarih": ["Tarih ve Zaman", "Tarihsel Bilgi", "Eski Çağ Medeniyetleri", "Tarım Devrimi", "Orta Çağ Medeniyetleri", "Ticaret Yolları"],
    "Coğrafya": ["Coğrafyanın Doğası", "Mekansal Bilgi Teknolojileri", "Harita Bilgisi", "Türkiye’nin Coğrafi Konumu", "İklim Türleri", "Nüfus", "Nüfus Piramitleri", "Ekonomik Faaliyetler", "Afetler"],
    "Türk Dili ve Edebiyatı": ["Sözün İnceliği", "Anlam Arayışı", "Cümlede Anlam", "Sözcükte Anlam", "Paragrafta Anlam", "Yazım Kuralları", "Noktalama İşaretleri"]
  },
  "10": {
    "Türk Dili ve Edebiyatı": ["Dil Bilgisi", "Yazım Kuralları", "Noktalama İşaretleri", "Sözün Ezgisi", "Dünden Bugüne", "Sözcükte Anlam", "Cümlede Anlam", "Paragrafta Anlam"],
    "Matematik": ["Asal Çarpanlar", "Ebob-Ekok", "Nicelikler ve Değişimler", "Fonksiyonlar", "Sayma Stratejileri", "Analitik Geometri", "Koşullu Olasılık", "Dik Üçgen ve Trigonometri"],
    "Fizik": ["Sabit Hızlı Hareket", "Sabit İvmeli Hareket", "Serbest Düşme", "Enerji", "İş, Güç", "Elektrik", "Ohm Yasası", "Dalgalar", "Rezonans ve Deprem"],
    "Kimya": ["Kimyasal Tepkimeler", "Mol Kavramı", "Kimyasal Hesaplamalar", "Gaz Yasaları", "İdeal Gaz Yasası", "Çözeltiler", "Derişim", "Çözünürlük", "Yeşil Kimya"],
    "Biyoloji": ["Güneşten Besinlere", "ATP", "Fotosentez", "Kemosentez", "Sindirim", "Hücresel Solunum", "Fermantasyon", "Ekosistem Ekolojisi", "Madde Döngüleri", "Atık Yönetimi"],
    "Coğrafya": ["CBS ve Uzaktan Algılama", "Tektonik Süreçler", "Yeryüzü Şekilleri", "Yerleşmeler", "Ekonomik Sektörler", "Afet Yönetimi"],
    "Tarih": ["Selçuklu Türkiyesi", "Osmanlı Kuruluş", "Devletleşme Sürecinde Savaşçılar", "Beylikten Devlete Osmanlı Medeniyeti", "Cihan Devleti Osmanlı", "Sömürgeci Politikalar"],
    "Felsefe": ["Felsefenin Doğası", "Mantık", "Varlık Felsefesi", "Bilgi Felsefesi", "Ahlak Felsefesi", "Siyaset Felsefesi", "Bilim Felsefesi"]
  },
  "11": {
    "Matematik": ["Trigonometrik Fonksiyonlar", "Kosinüs Teoremi", "Sinüs Teoremi", "Analitik Geometri", "Doğrunun Analitiği", "Parabol", "Fonksiyon Dönüşümleri", "Eşitsizlik Sistemleri", "Çember ve Daire", "Uzay Geometri", "Katı Cisimler"],
    "Fizik": ["Vektörler", "Bağıl Hareket", "Newton Yasaları", "İvme", "Atışlar", "Momentum", "Tork", "Ağırlık Merkezi", "Basit Makineler", "Elektriksel Kuvvet", "Sığa", "Manyetizma", "Alternatif Akım"],
    "Kimya": ["Kuantum Modeli", "Periyodik Sistem", "Yükseltgenme Basamakları", "Gaz Yasaları", "Gaz Karışımları", "Sıvı Çözeltiler", "Koligatif Özellikler", "Entalpi", "Tepkime Hızı", "Kimyasal Denge"],
    "Biyoloji": ["Sinir Sistemi", "Endokrin Sistem", "Duyu Organları", "Destek ve Hareket", "Sindirim Sistemi", "Dolaşım Sistemi", "Lenf Dolaşımı", "Bağışıklık", "Solunum Sistemi", "Üriner Sistem", "Üreme Sistemi", "Komünite Ekolojisi"],
    "Tarih": ["Değişen Dünya Dengeleri", "Denizcilik Sratejileri", "Devrimler Çağı", "Sanayi İnkılabı", "Denge Stratejisi", "Tanzimat Fermanı", "Islahat Fermanı", "Modern Ordu"],
    "Coğrafya": ["Biyoçeşitlilik", "Enerji Akışı", "Su Ekosistemleri", "Nüfus Politikaları", "Şehirlerin Fonksiyonları", "Türkiye Ekonomisi", "Kültür Bölgeleri", "Küresel Ticaret", "Turizm", "Uluslararası Örgütler", "Çevre Sorunları"]
  }
};

const HomeworkBuilder: React.FC<HomeworkBuilderProps> = ({ student, onSave, initialData }) => {
  const [activeInternalTab, setActiveInternalTab] = useState<'TAKIP' | 'PLAN' | 'EXTRA'>('TAKIP');
  const [examMode, setExamMode] = useState('TYT');
  const [selectedDers, setSelectedDers] = useState('');
  const [selectedKonu, setSelectedKonu] = useState('');
  const [kaynakNotu, setKaynakNotu] = useState('');
  const [trackRows, setTrackRows] = useState<HomeworkRow[]>(initialData?.trackRows || []);
  const [weeklyPlan, setWeeklyPlan] = useState<any>(initialData?.weeklyPlan || { pazartesi: '', sali: '', carsamba: '', persembe: '', cuma: '', cumartesi: '', pazar: '' });
  const [institution, setInstitution] = useState(initialData?.institution || 'Atlas Eğitim');
  const [studentName, setStudentName] = useState(student.fullName);
  const [extraTasks, setExtraTasks] = useState<string[]>(initialData?.tasks || []);
  const [extraQrs, setExtraQrs] = useState<string[]>(initialData?.qrs || []);
  const [isFitMode, setIsFitMode] = useState(false);
  const [previewMode, setPreviewMode] = useState<'BOTH' | 'TRACK' | 'PLAN'>('BOTH');
  const [isGenerating, setIsGenerating] = useState(false);

  const pdfRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const defaultDers = Object.keys(ALL_DATA[examMode])[0];
    setSelectedDers(defaultDers);
  }, [examMode]);

  useEffect(() => {
    if (selectedDers && ALL_DATA[examMode][selectedDers]) {
      setSelectedKonu(ALL_DATA[examMode][selectedDers][0]);
    }
  }, [selectedDers, examMode]);

  const addRow = () => {
    setTrackRows([...trackRows, { id: Date.now(), exam: examMode, ders: selectedDers, konu: selectedKonu, kaynak: kaynakNotu || "-" }]);
    setKaynakNotu('');
  };

  const deleteRow = (id: number) => setTrackRows(trackRows.filter(r => r.id !== id));

  const downloadPDF = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    
    const element = pdfRef.current;
    if (!element) {
      setIsGenerating(false);
      return;
    }
    
    try {
      const html2pdf = (window as any).html2pdf;
      if (!html2pdf) {
        alert("PDF Kütüphanesi yüklenemedi.");
        setIsGenerating(false);
        return;
      }

      const originalTransform = element.style.transform;
      const originalBoxShadow = element.style.boxShadow;
      const originalMargin = element.style.margin;
      
      element.style.transform = 'none';
      element.style.boxShadow = 'none';
      element.style.margin = '0';

      const opt = {
        margin: 0,
        filename: `${studentName.replace(/\s+/g, '_')}_Program.pdf`,
        image: { type: 'jpeg', quality: 1 },
        html2canvas: { 
          scale: 2, 
          useCORS: true, 
          scrollY: 0,
          scrollX: 0
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      await html2pdf().set(opt).from(element).save();
      
      element.style.transform = originalTransform;
      element.style.boxShadow = originalBoxShadow;
      element.style.margin = originalMargin;
    } catch (err) {
      console.error("PDF Hatası:", err);
      alert("PDF oluşturulurken bir hata oluştu.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    onSave({
      id: initialData?.id,
      studentId: student.id,
      title: `${studentName} - Program`,
      institution,
      trackRows,
      weeklyPlan,
      tasks: extraTasks,
      qrs: extraQrs
    });
  };

  const toggleFitMode = () => setIsFitMode(!isFitMode);
  
  const trackRowsCalc = trackRows || [];
  const maxLenKonu = Math.max(1, ...trackRowsCalc.map(x => (x.konu || '').length));
  const maxLenKaynak = Math.max(1, ...trackRowsCalc.map(x => (x.kaynak || '').length));
  const base1 = 20, base4 = 5, remaining = 75;
  const diff = (maxLenKaynak - maxLenKonu) / (maxLenKaynak + maxLenKonu || 1);
  let shareKaynak = 0.50 + (0.18 * diff);
  shareKaynak = Math.max(0.38, Math.min(0.62, shareKaynak));
  const w3 = remaining * shareKaynak;
  const w2 = remaining - w3;

  const rowCount = trackRows.length;
  const densityClass = rowCount > 25 ? 'super-compact' : rowCount > 15 ? 'compact-layout' : '';

  return (
    <div className={`flex flex-col lg:flex-row gap-10 ${isFitMode ? 'pdf-fit-page' : ''}`}>
      {/* Sidebar - Control Panel */}
      <div className="lg:w-[380px] space-y-6 no-print-ui shrink-0">
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border-2 border-slate-100">
          <h2 className="text-xl font-black text-blue-600 mb-4 italic uppercase tracking-tighter border-b border-slate-50 pb-2">Program Bilgileri</h2>
          <div className="space-y-3">
            <input type="text" value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="Öğrenci Ad Soyad" className="w-full rounded-2xl p-4 bg-slate-50 border-2 border-slate-50 font-black text-slate-900 outline-none" />
            <input type="text" value={institution} onChange={e => setInstitution(e.target.value)} placeholder="Kurum Bilgisi" className="w-full rounded-2xl p-4 bg-slate-50 border-2 border-slate-50 font-black text-slate-900 outline-none" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] shadow-sm border-2 border-slate-100">
          <div className="flex gap-1 mb-6 p-1 bg-slate-100 rounded-2xl">
            {(['TAKIP', 'PLAN', 'EXTRA'] as const).map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveInternalTab(tab)}
                className={`flex-1 py-3 rounded-xl font-black text-[10px] transition-all uppercase tracking-widest ${activeInternalTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
              >
                {tab === 'TAKIP' ? 'Konu' : tab === 'PLAN' ? 'Plan' : 'Extra'}
              </button>
            ))}
          </div>

          {activeInternalTab === 'TAKIP' && (
            <div className="space-y-4">
              <div className="flex gap-1.5 flex-wrap">
                {['TYT', 'AYT', '9', '10', '11'].map(mode => (
                  <button 
                    key={mode}
                    onClick={() => setExamMode(mode)}
                    className={`flex-1 py-2.5 rounded-xl text-[9px] font-black border-2 transition-all ${examMode === mode ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-slate-900 border-slate-100'}`}
                  >
                    {mode === 'TYT' || mode === 'AYT' ? mode : mode + '. SINIF'}
                  </button>
                ))}
              </div>
              <select value={selectedDers} onChange={e => setSelectedDers(e.target.value)} className="w-full rounded-2xl p-4 bg-slate-50 border-2 border-slate-50 font-black text-slate-900 outline-none appearance-none">
                {Object.keys(ALL_DATA[examMode]).map(d => <option key={d} value={d}>{DERS_IKONLARI[d] || ""} {d}</option>)}
              </select>
              <select value={selectedKonu} onChange={e => setSelectedKonu(e.target.value)} className="w-full rounded-2xl p-4 bg-slate-50 border-2 border-slate-50 font-black text-slate-900 outline-none appearance-none">
                {(ALL_DATA[examMode][selectedDers] || []).map((k: any) => <option key={k} value={k}>{k}</option>)}
              </select>
              <input type="text" value={kaynakNotu} onChange={e => setKaynakNotu(e.target.value)} placeholder="Program Notu..." className="w-full rounded-2xl p-4 bg-slate-50 border-2 border-slate-50 font-black text-slate-900 outline-none" />
              <button onClick={addRow} className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl uppercase tracking-widest text-xs hover:bg-blue-700 transition-all">Listeye Ekle</button>
            </div>
          )}

          {activeInternalTab === 'PLAN' && (
            <div className="space-y-2 max-h-[400px] overflow-auto pr-2">
              {Object.keys(weeklyPlan).map(day => (
                <div key={day}>
                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1 ml-2">{day}</label>
                   <textarea 
                    value={weeklyPlan[day]} 
                    onChange={e => setWeeklyPlan({...weeklyPlan, [day]: e.target.value})} 
                    className="w-full rounded-xl p-3 bg-slate-50 border-2 border-slate-50 font-bold text-slate-900 text-sm outline-none resize-none" rows={2} 
                  />
                </div>
              ))}
            </div>
          )}

          {activeInternalTab === 'EXTRA' && (
            <div className="space-y-4">
              <button onClick={() => setExtraTasks([...extraTasks, ''])} className="w-full py-3 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl text-[10px] font-black text-slate-900 uppercase tracking-widest">+ Hedef / Görev</button>
              <div className="space-y-2">
                {extraTasks.map((t, i) => (
                  <div key={i} className="flex gap-2">
                    <input type="text" value={t} onChange={e => {
                      const newT = [...extraTasks]; newT[i] = e.target.value; setExtraTasks(newT);
                    }} className="flex-1 rounded-xl p-2 bg-slate-50 border-2 border-slate-50 font-bold text-slate-900 text-xs" />
                    <button onClick={() => setExtraTasks(extraTasks.filter((_, idx) => idx !== i))} className="w-8 h-8 bg-red-50 text-red-600 rounded-lg flex items-center justify-center font-black">✕</button>
                  </div>
                ))}
              </div>
              <button onClick={() => setExtraQrs([...extraQrs, ''])} className="w-full py-3 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl text-[10px] font-black text-slate-900 uppercase tracking-widest">+ QR Linki</button>
              <div className="space-y-2">
                {extraQrs.map((q, i) => (
                  <div key={i} className="flex gap-2">
                    <input type="text" value={q} onChange={e => {
                      const newQ = [...extraQrs]; newQ[i] = e.target.value; setExtraQrs(newQ);
                    }} className="flex-1 rounded-xl p-2 bg-slate-50 border-2 border-slate-50 font-bold text-slate-900 text-xs" />
                    <button onClick={() => setExtraQrs(extraQrs.filter((_, idx) => idx !== i))} className="w-8 h-8 bg-red-50 text-red-600 rounded-lg flex items-center justify-center font-black">✕</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3">
          <button 
            onClick={downloadPDF} 
            disabled={isGenerating}
            className={`w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-[1.5rem] shadow-xl uppercase text-sm tracking-widest transition-all flex items-center justify-center gap-3 ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isGenerating ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span>🖨️ PDF ÇIKTISI AL</span>
            )}
          </button>
          
          <button onClick={toggleFitMode} className={`w-full text-white font-black py-4 rounded-2xl shadow-lg uppercase text-xs tracking-widest transition-all ${isFitMode ? 'bg-orange-600' : 'bg-slate-400 hover:bg-slate-500'}`}>
            Önizleme Ölçek: {isFitMode ? "TAM SAYFA" : "GERÇEK"}
          </button>
          
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setPreviewMode(p => p === 'BOTH' ? 'TRACK' : p === 'TRACK' ? 'PLAN' : 'BOTH')} className="bg-white border-2 border-slate-100 text-slate-900 font-black py-4 rounded-2xl uppercase text-[10px] tracking-widest">
              Görünüm: <span className="text-blue-600">{previewMode === 'BOTH' ? 'Tümü' : previewMode === 'TRACK' ? 'Takip' : 'Plan'}</span>
            </button>
            <button onClick={handleSave} className="bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl uppercase text-[10px] tracking-widest hover:bg-black transition-all">
              {initialData ? 'Programı Güncelle' : 'Programı Kaydet'}
            </button>
          </div>
        </div>
      </div>

      {/* Render Area - Preview */}
      <div className="flex-1 flex justify-center bg-slate-100 p-8 rounded-[3rem] border shadow-inner overflow-auto h-[85vh]">
         <div 
           ref={pdfRef}
           id="pdf-render-area" 
           className={`shrink-0 shadow-2xl origin-top scale-90 ${isFitMode ? 'pdf-fit-page' : ''} ${densityClass}`}
           style={{ 
             width: '210mm',
             minHeight: '297mm',
             margin: '0 auto',
             background: '#ffffff',
             padding: '15mm 10mm 10mm 10mm',
             display: 'flex',
             flexDirection: 'column',
             boxSizing: 'border-box',
             position: 'relative',
             '--w-track-1': `${base1}%`, 
             '--w-track-2': `${w2}%`, 
             '--w-track-3': `${w3}%`, 
             '--w-track-4': `${base4}%` 
           } as any}
         >
            <div className="flex justify-between items-start border-b-4 border-slate-900 pb-3 mb-3 header-sec">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">Konu Atlası</h1>
                    <p className="text-slate-900 font-black uppercase tracking-[0.3em] text-[8px] mt-2 italic">{institution}</p>
                </div>
                <div className="text-right">
                    <p className="font-black text-2xl text-slate-900 tracking-tighter uppercase leading-none">{studentName}</p>
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mt-1">Eğitim Raporu</p>
                    <p className="text-[9px] text-slate-400 mt-1 font-bold">{new Date().toLocaleDateString('tr-TR')}</p>
                </div>
            </div>

            {(previewMode === 'BOTH' || previewMode === 'TRACK') && (
              <div id="viewTrack" className="table-sec">
                <table className="track-table">
                    <colgroup>
                        <col className="col-1" />
                        <col className="col-2" />
                        <col className="col-3" />
                        <col className="col-4" />
                    </colgroup>
                    <thead>
                        <tr>
                            <th className="bg-slate-50 text-slate-900 font-black uppercase text-[9px]">Sınav / Branş</th>
                            <th className="bg-slate-50 text-slate-900 font-black uppercase text-[9px]">Konu</th>
                            <th className="bg-slate-50 text-slate-900 font-black uppercase text-[9px]">Program ve Notlar</th>
                            <th className="no-print-item bg-slate-50"></th>
                        </tr>
                    </thead>
                    <tbody>
                      {trackRows.length === 0 ? (
                        <tr><td colSpan={4} className="text-center py-10 opacity-30 font-black italic">Veri bulunmamaktadır.</td></tr>
                      ) : trackRows.map(r => (
                        <tr key={r.id}>
                          <td>
                            <div className="font-black text-[10px] text-slate-900 leading-tight">{DERS_IKONLARI[r.ders] || "•"} {r.ders}</div>
                            <span className={`badge-${r.exam.toLowerCase()} mt-1`}>{r.exam}</span>
                          </td>
                          <td className="font-black text-slate-900 text-[10px] italic leading-tight">{r.konu}</td>
                          <td className="text-slate-900 font-black italic text-[10px] leading-snug opacity-70">{r.kaynak}</td>
                          <td className="no-print-item text-center">
                            <button onClick={() => deleteRow(r.id)} className="w-7 h-7 bg-slate-50 text-slate-900 hover:text-red-600 rounded-lg flex items-center justify-center font-black">✕</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                </table>
              </div>
            )}

            {(previewMode === 'BOTH' || previewMode === 'PLAN') && (
              <div id="viewPlan" className="plan-sec">
                <table className="plan-table mt-1">
                    <thead>
                        <tr>
                          <th className="bg-slate-900 text-white font-black text-[8px]">PZT</th>
                          <th className="bg-slate-900 text-white font-black text-[8px]">SALI</th>
                          <th className="bg-slate-900 text-white font-black text-[8px]">ÇAR</th>
                          <th className="bg-slate-900 text-white font-black text-[8px]">PER</th>
                          <th className="bg-slate-900 text-white font-black text-[8px]">CUMA</th>
                          <th className="bg-slate-900 text-white font-black text-[8px]">CMT</th>
                          <th className="bg-slate-900 text-white font-black text-[8px]">PAZ</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                          {['pazartesi', 'sali', 'carsamba', 'persembe', 'cuma', 'cumartesi', 'pazar'].map(day => (
                            <td key={day} className="text-slate-900 font-black text-[9px] leading-tight text-center">{(weeklyPlan as any)[day] || "-"}</td>
                          ))}
                        </tr>
                    </tbody>
                </table>
              </div>
            )}

            <div className="border-t-2 border-slate-900 pt-2 mt-auto footer-sec">
                <div className="bg-slate-50 p-3 rounded-[1.5rem] border-2 border-slate-100">
                    <h3 className="text-[10px] font-black text-slate-900 uppercase mb-2 tracking-[0.4em] flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-orange-500 rounded-full"></span> Haftalık Hedef Paneli
                    </h3>
                    <div className="grid grid-cols-12 gap-4">
                        <div className="col-span-10">
                            <div className="task-area task-two-col">
                               <div className="task-col">
                                  {extraTasks.filter((_, idx) => idx % 2 === 0).map((t, i) => t && (
                                    <div key={i} className="flex items-start gap-2 text-[10px] text-slate-900 font-black italic leading-tight">
                                        <div className="w-3 h-3 border border-slate-900 rounded-sm mt-0.5 flex-shrink-0"></div>
                                        <span>{t}</span>
                                    </div>
                                  ))}
                               </div>
                               <div className="task-col">
                                  {extraTasks.filter((_, idx) => idx % 2 !== 0).map((t, i) => t && (
                                    <div key={i} className="flex items-start gap-2 text-[10px] text-slate-900 font-black italic leading-tight">
                                        <div className="w-3 h-3 border border-slate-900 rounded-sm mt-0.5 flex-shrink-0"></div>
                                        <span>{t}</span>
                                    </div>
                                  ))}
                               </div>
                            </div>
                        </div>
                        <div className="col-span-2 flex flex-col items-center justify-start gap-2">
                            {extraQrs.map((q, i) => q && (
                              <div key={i} className="p-1 border border-slate-200 rounded-lg bg-white shadow-xs">
                                <QRCodeComponent text={q} size={45} />
                              </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-2 flex justify-between items-end border-t border-slate-100 mt-3 signature-sec">
                <p className="text-[8px] text-slate-900 font-black uppercase tracking-[0.4em] italic opacity-40">Atlas Eğitim Raporu</p>
                <div className="text-right">
                    <div className="w-24 h-1 bg-slate-900 mb-1 ml-auto"></div>
                    <p className="text-[8px] text-slate-900 font-black uppercase tracking-[0.4em]">Onay</p>
                </div>
            </div>
         </div>
      </div>

      <style>{`
        #pdf-render-area {
            width: 210mm;
            height: 297mm;
            background: #ffffff;
            padding: 15mm 10mm 10mm 10mm;
            display: flex;
            flex-direction: column;
            box-sizing: border-box;
            position: relative;
        }
        .track-table, .plan-table { table-layout: fixed; width: 100%; border-collapse: collapse; margin-bottom: 5px; }
        .track-table th, .track-table td, .plan-table th, .plan-table td { 
            border: 1px solid #cbd5e1; padding: 4px 6px; vertical-align: top; word-wrap: break-word; line-height: 1.2; font-size: 8.5pt; color: #0f172a;
        }
        .plan-table td { white-space: pre-wrap; min-height: 30px; }
        .track-table th, .plan-table th { background: #f8fafc; font-size: 8pt; font-weight: 900; color: #000000; text-transform: uppercase; }
        
        .track-table col.col-1{ width: var(--w-track-1); }
        .track-table col.col-2{ width: var(--w-track-2); }
        .track-table col.col-3{ width: var(--w-track-3); }
        .track-table col.col-4{ width: var(--w-track-4); }

        .badge-tyt { background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; padding: 1px 3px; border-radius: 3px; font-weight: 900; font-size: 7pt; display: inline-block; }
        .badge-ayt { background: #fff7ed; color: #9a3412; border: 1px solid #fed7aa; padding: 1px 3px; border-radius: 3px; font-weight: 900; font-size: 7pt; display: inline-block; }
        
        .task-area{ display:flex; flex-direction:column-reverse; gap:0.2rem; }
        .task-area.task-two-col{ display:grid; grid-template-columns: 1fr 1fr; gap:0.8rem; }

        /* Kompakt Mod - Otomatik Sığdırma */
        .compact-layout .track-table td, .compact-layout .track-table th, 
        .compact-layout .plan-table td, .compact-layout .plan-table th {
            padding: 3px 5px !important;
            font-size: 8pt !important;
        }
        .compact-layout h1, .compact-layout h2 { font-size: 1.2rem !important; }

        /* Süper Kompakt Mod - Maksimum Veri */
        .super-compact .track-table td, .super-compact .track-table th {
            padding: 2px 4px !important;
            font-size: 7pt !important;
        }
        .super-compact .plan-table td { font-size: 7pt !important; padding: 2px !important; }
        .super-compact .header-sec { margin-bottom: 5px !important; padding-bottom: 5px !important; }
        .super-compact h1, .super-compact h2 { font-size: 1rem !important; }
        .super-compact .footer-sec { padding-top: 5px !important; margin-top: auto !important; }
        .super-compact .signature-sec { margin-top: 5px !important; }

        .pdf-fit-page #pdf-render-area { scale: 1 !important; transform-origin: top left !important; }
        
        @media print {
          .no-print-ui, .no-print-item { display: none !important; }
        }
      `}</style>
    </div>
  );
};

const QRCodeComponent: React.FC<{text: string, size?: number}> = ({ text, size = 60 }) => {
  const containerId = `qr-${Math.random().toString(36).substr(2, 9)}`;
  useEffect(() => {
    const el = document.getElementById(containerId);
    if(el && (window as any).QRCode) {
      el.innerHTML = '';
      new (window as any).QRCode(el, { text, width: size, height: size });
    }
  }, [text, size]);
  return <div id={containerId}></div>;
};

export default HomeworkBuilder;
