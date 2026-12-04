import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Gift, Instagram, Linkedin, Mail, MapPin,
  Menu, Phone, Plus, Search, Trash2, X,
} from 'lucide-react';
import {
  ALL, CATEGORIES, CONTACT, EXTRAS, FEATURES, PRODUCTS, QTY_OPTIONS, SECTORS, SOCIALS, STEPS, imageSpec,
} from './data.js';

const BASE = import.meta.env.BASE_URL;
const STORAGE_KEY = 'littlebirdbox-quote';
const FORM_ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT;
const SOCIAL_ICONS = { instagram: Instagram, linkedin: Linkedin };

/* ---------- sabit süreli kaydırma ----------
   Tarayıcının yerleşik "smooth" davranışı çok uzun mesafelerde yavaşlıyor ya da yarıda kesilebiliyor.
   Bu yüzden süre mesafeye göre sınırlanan kendi animasyonumuzu kullanıyoruz. */
let scrollToken = 0;
function scrollToY(y) {
  const token = ++scrollToken;
  const start = window.scrollY;
  const delta = y - start;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced || Math.abs(delta) < 4) { window.scrollTo({ top: y, behavior: 'instant' }); return; }
  const dur = Math.min(1100, Math.max(450, Math.abs(delta) * 0.22));
  let t0;
  const cancel = () => { scrollToken++; };
  window.addEventListener('wheel', cancel, { once: true, passive: true });
  window.addEventListener('touchstart', cancel, { once: true, passive: true });
  const step = (ts) => {
    if (token !== scrollToken) return;
    t0 ??= ts;
    const p = Math.min(1, (ts - t0) / dur);
    window.scrollTo({ top: start + delta * (1 - (1 - p) ** 3), behavior: 'instant' });
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function scrollToId(id) {
  if (id === 'top') { scrollToY(0); return; }
  const el = document.getElementById(id);
  if (!el) return;
  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 78;
  scrollToY(Math.max(0, el.getBoundingClientRect().top + window.scrollY - header));
}

/* ---------- yardımcılar ---------- */

// Responsive görsel: srcset + sizes + width/height (layout kaymasını önler)
function Pic({ name, sizes, alt = '', eager = false, className }) {
  const { widths, ratio } = imageSpec(name);
  const max = widths[widths.length - 1];
  const fallback = widths[Math.min(1, widths.length - 1)];
  return (
    <img
      className={className}
      src={`${BASE}images/${name}-${fallback}.webp`}
      srcSet={widths.map((w) => `${BASE}images/${name}-${w}.webp ${w}w`).join(', ')}
      sizes={sizes}
      width={max}
      height={Math.round((max * ratio[1]) / ratio[0])}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
    />
  );
}

// Başlıkları kelime kelime böler; <em> gibi iç öğeleri korur. CSS ile sırayla yukarı çıkar.
function Words({ children }) {
  let i = 0;
  const walk = (node) => React.Children.map(node, (c) => {
    if (typeof c === 'string') {
      return c.split(/(\s+)/).map((part, k) => (
        part === '' || /^\s+$/.test(part)
          ? part
          : <span className="w" key={k}><span style={{ '--i': i++ }}>{part}</span></span>
      ));
    }
    if (React.isValidElement(c)) return React.cloneElement(c, undefined, walk(c.props.children));
    return c;
  });
  return <>{walk(children)}</>;
}

// Hafif paralaks: [data-parallax] içindeki görsel, kaydırdıkça birkaç piksel kayar (yalnızca masaüstü)
function useParallax() {
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 821px) and (prefers-reduced-motion: no-preference)');
    if (!mq.matches) return undefined;
    const els = [...document.querySelectorAll('[data-parallax]')];
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        const ratio = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
        el.style.setProperty('--py', `${(-ratio * r.height * 0.045).toFixed(1)}px`);
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);
}

function useReveal() {
  useEffect(() => {
    const els = [...document.querySelectorAll('[data-reveal]')];
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }),
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

// Teklif listesi: [{ id, qty, extras }]. Eski biçim (yalnızca id dizisi) da okunur.
function loadQuote() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .map((r) => (typeof r === 'number' ? { id: r, qty: null, extras: [] } : r))
      .filter((r) => r && PRODUCTS.some((p) => p.id === r.id))
      .map((r) => ({
        id: r.id,
        qty: QTY_OPTIONS.includes(r.qty) ? r.qty : null,
        extras: Array.isArray(r.extras) ? r.extras.filter((x) => EXTRAS.includes(x)) : [],
      }));
  } catch { return []; }
}

// "25–100 kutu · Logo ve markalama, Kişiye özel kart"
const describe = (it) => [it.qty ? `${it.qty} kutu` : null, it.extras?.length ? it.extras.join(', ') : null].filter(Boolean).join(' · ');

/* ---------- ürün detay penceresi ---------- */
function ProductModal({ product, list, item, onClose, onNav, onOpen, onSave, onRemove }) {
  const [qty, setQty] = useState(item?.qty ?? null);
  const [extras, setExtras] = useState(item?.extras ?? []);
  const [saved, setSaved] = useState(false);
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);
  const closeRef = useRef(null);

  // açılışta odağı pencereye al, kapanınca eski yere döndür
  useEffect(() => {
    const prev = document.activeElement;
    closeRef.current?.focus();
    return () => prev?.focus?.();
  }, []);

  // başka ürüne geçilince seçimler o ürünün kayıtlı değerlerine döner
  useEffect(() => {
    setQty(item?.qty ?? null);
    setExtras(item?.extras ?? []);
    setSaved(false);
    bodyRef.current?.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const idx = list.findIndex((p) => p.id === product.id);
  const similar = PRODUCTS.filter((p) => p.id !== product.id && p.cat.some((c) => product.cat.includes(c))).slice(0, 3);
  const inList = !!item;
  const toggleExtra = (x) => { setSaved(false); setExtras((cur) => (cur.includes(x) ? cur.filter((y) => y !== x) : [...cur, x])); };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') onNav(-1);
    else if (e.key === 'ArrowRight') onNav(1);
    else if (e.key === 'Tab') {
      const f = [...dialogRef.current.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])')].filter((n) => !n.disabled);
      if (!f.length) return;
      const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="pm-title" onClick={(e) => e.stopPropagation()} onKeyDown={onKeyDown}>
        <button className="modal-close" ref={closeRef} onClick={onClose} aria-label="Pencereyi kapat"><X size={22} /></button>

        <div className="modal-media">
          <Pic name={product.img} sizes="(max-width:820px) 100vw, 480px" alt={product.name} eager />
          {product.tag && <span className="product-tag">{product.tag}</span>}
          {list.length > 1 && (
            <div className="modal-pager">
              <button onClick={() => onNav(-1)} aria-label="Önceki konsept"><ChevronLeft size={20} /></button>
              <span>{idx + 1} / {list.length}</span>
              <button onClick={() => onNav(1)} aria-label="Sonraki konsept"><ChevronRight size={20} /></button>
            </div>
          )}
        </div>

        <div className="modal-side">
          <div className="modal-body" ref={bodyRef}>
            <p className="eyebrow">{product.cat.join(' · ')}</p>
            <h2 id="pm-title">{product.name}</h2>
            <p className="modal-desc">{product.desc}</p>

            <section className="modal-block">
              <h3>Kutunun içinde</h3>
              <ul className="contents">{product.items.map((t) => <li key={t}><Check size={16} />{t}</li>)}</ul>
              <p className="fine">İçerik örnektir; hedef kitlenize ve bütçenize göre birlikte şekillendirilir.</p>
            </section>

            <section className="modal-block">
              <h3>Tahmini adet</h3>
              <div className="opt-chips" role="group" aria-label="Tahmini adet">
                {QTY_OPTIONS.map((q) => (
                  <button key={q} aria-pressed={qty === q} className={qty === q ? 'on' : ''} onClick={() => { setSaved(false); setQty(qty === q ? null : q); }}>{q} kutu</button>
                ))}
              </div>
            </section>

            <section className="modal-block">
              <h3>Kişiselleştirme</h3>
              <div className="opt-chips" role="group" aria-label="Kişiselleştirme seçenekleri">
                {EXTRAS.map((x) => (
                  <button key={x} aria-pressed={extras.includes(x)} className={extras.includes(x) ? 'on' : ''} onClick={() => toggleExtra(x)}>
                    {extras.includes(x) && <Check size={14} />}{x}
                  </button>
                ))}
              </div>
            </section>

            {similar.length > 0 && (
              <section className="modal-block">
                <h3>Benzer konseptler</h3>
                <ul className="similar">
                  {similar.map((p) => (
                    <li key={p.id}>
                      <button onClick={() => onOpen(p.id)}>
                        <img src={`${BASE}images/${p.img}-400.webp`} alt="" width="400" height="500" loading="lazy" decoding="async" />
                        <span>{p.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <div className="modal-actions">
            {inList && <button className="btn btn-ghost" onClick={() => onRemove(product.id)}><Trash2 size={16} /> Çıkar</button>}
            <button className="btn btn-dark" onClick={() => { onSave(product.id, { qty, extras }); setSaved(true); }}>
              {saved ? <><Check size={18} /> Listeye kaydedildi</> : inList ? <>Listeyi güncelle</> : <>Teklif listesine ekle <Plus size={18} /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const Logo = ({ className = '', onClick, light = false }) => (
  <a className={`logo ${className}`} href="#top" onClick={onClick} aria-label="Littlebirdbox ana sayfa">
    <img className="logo-img" src={`${BASE}${light ? 'logo-light' : 'logo-dark'}.webp`} width="1073" height="145" alt="littlebirdbox" decoding="async" />
  </a>
);

// Dönen damga: yazı bir daire üzerinde akar
const Stamp = () => (
  <div className="stamp" aria-hidden="true">
    <svg className="ring" viewBox="0 0 120 120">
      <defs><path id="circ" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
      {/* textLength: yazıyı halkanın çevresine (≈276) tam oturtur, uç uca binmez */}
      <text><textPath href="#circ" textLength="270" lengthAdjust="spacing">ELLE PAKETLENİR • ÖZENLE SEÇİLİR • </textPath></text>
    </svg>
    <Gift size={22} strokeWidth={1.4} />
  </div>
);

/* ---------- uygulama ---------- */

export default function App() {
  const [active, setActive] = useState(ALL);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState(loadQuote);
  const [detailId, setDetailId] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | mail | sent | error
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);

  useReveal();
  useParallax();

  // quote: ürün bilgisi + seçilen adet/seçenekler birlikte
  const quote = useMemo(() => items.map((it) => ({ ...PRODUCTS.find((p) => p.id === it.id), ...it })), [items]);
  const inQuote = (id) => items.some((it) => it.id === id);
  const toggle = (id) => setItems((cur) => (cur.some((it) => it.id === id) ? cur.filter((it) => it.id !== id) : [...cur, { id, qty: null, extras: [] }]));
  const saveItem = (id, { qty, extras }) => setItems((cur) => (cur.some((it) => it.id === id)
    ? cur.map((it) => (it.id === id ? { id, qty, extras } : it))
    : [...cur, { id, qty, extras }]));
  const removeItem = (id) => setItems((cur) => cur.filter((it) => it.id !== id));

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr');
    return PRODUCTS.filter((p) =>
      (active === ALL || p.cat.includes(active)) &&
      (!q || p.name.toLocaleLowerCase('tr').includes(q) || p.note.toLocaleLowerCase('tr').includes(q)));
  }, [active, query]);

  const detail = detailId ? PRODUCTS.find((p) => p.id === detailId) : null;
  const detailList = detail && visible.some((p) => p.id === detail.id) ? visible : PRODUCTS;
  const navDetail = (dir) => {
    const i = detailList.findIndex((p) => p.id === detailId);
    setDetailId(detailList[(i + dir + detailList.length) % detailList.length].id);
  };
  const editFromDrawer = (id) => { setDrawer(false); setDetailId(id); };

  const go = useCallback((id) => {
    setMenu(false);
    setDrawer(false);
    setDetailId(null);
    // menü/çekmece kapanırken scroll kilidi kalkana kadar bekle
    setTimeout(() => scrollToId(id), 60);
  }, []);

  const submitForm = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const data = {
      name: f.get('name'), company: f.get('company'), email: f.get('email'), message: f.get('message'),
      concepts: quote.map((p) => (describe(p) ? `${p.name} (${describe(p)})` : p.name)),
    };
    if (FORM_ENDPOINT) {
      setStatus('sending');
      try {
        const r = await fetch(FORM_ENDPOINT, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data),
        });
        setStatus(r.ok ? 'sent' : 'error');
      } catch { setStatus('error'); }
      return;
    }
    // Form servisi tanımlı değilse: e-posta uygulamasını hazır mesajla aç
    const body = [
      `Ad: ${data.name}`, `Şirket: ${data.company || '-'}`, `E-posta: ${data.email}`,
      ...(data.concepts.length ? ['', 'Seçilen konseptler:', ...data.concepts.map((c) => `- ${c}`)] : []),
      '', data.message,
    ].join('\n');
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Littlebirdbox teklif talebi')}&body=${encodeURIComponent(body)}`;
    setStatus('mail');
  };

  const focusSearch = () => {
    go('collection');
    setTimeout(() => searchRef.current?.focus({ preventScroll: true }), 700);
  };

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* özel mod */ } }, [items]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // menü/çekmece açıkken arka plan kaymasın, Esc ile kapansın
  useEffect(() => {
    document.body.style.overflow = menu || drawer || detailId ? 'hidden' : '';
    const onKey = (e) => { if (e.key === 'Escape') { setMenu(false); setDrawer(false); setDetailId(null); } };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [menu, drawer, detailId]);

  return (
    <>
      <div className="announcement">
        <span>Markanıza özel tasarlanan hediye kutuları</span>
        <i aria-hidden="true">✳</i>
        <span className="hide-sm">Teklif için bize yazın</span>
      </div>

      <header className={`header ${scrolled ? 'is-scrolled' : ''}`}>
        <button className="icon-btn menu-toggle" onClick={() => setMenu((m) => !m)} aria-label={menu ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={menu}>
          {menu ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className="nav nav-left" aria-label="Ana menü">
          <button onClick={() => go('corporate')}>Neden Littlebirdbox</button>
          <button onClick={() => go('process')}>Süreç</button>
          <button onClick={() => go('collection')}>Koleksiyon</button>
        </nav>
        <Logo onClick={(e) => { e.preventDefault(); setMenu(false); scrollToY(0); }} />
        <div className="nav nav-right">
          <button className="nav-link" onClick={() => go('contact-form')}>İletişim</button>
          <button className="icon-btn" onClick={focusSearch} aria-label="Koleksiyonda ara"><Search size={20} strokeWidth={1.6} /></button>
          <button className="quote-btn" onClick={() => setDrawer(true)} aria-label={`Teklif listesi, ${quote.length} ürün`}>
            <Gift size={19} strokeWidth={1.6} />
            <span className="quote-label">Teklif listem</span>
            <b>{quote.length}</b>
          </button>
        </div>
      </header>

      {/* mobil tam ekran menü */}
      <div className={`mobile-menu ${menu ? 'open' : ''}`} aria-hidden={!menu}>
        <nav aria-label="Mobil menü">
          {[['corporate', 'Neden Littlebirdbox'], ['process', 'Süreç'], ['collection', 'Koleksiyon'], ['contact-form', 'İletişim']].map(([id, label], i) => (
            <button key={id} style={{ '--i': i }} onClick={() => go(id)} tabIndex={menu ? 0 : -1}>{label}<ArrowUpRight size={20} strokeWidth={1.4} /></button>
          ))}
        </nav>
        <div className="mobile-menu-foot">
          <a href={`mailto:${CONTACT.email}`}><Mail size={16} /> {CONTACT.email}</a>
          <a href={CONTACT.phoneHref}><Phone size={16} /> {CONTACT.phone}</a>
        </div>
      </div>

      <main id="top">
        {/* ---- hero ---- */}
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Kurumsal hediye atölyesi</p>
            <h1 data-reveal="words"><Words>Hediyeniz, markanızın <em>ilk izlenimi.</em></Words></h1>
            <p className="lead">
              Çalışanlarınıza, müşterilerinize ve iş ortaklarınıza; markanızın dilini taşıyan, elle hazırlanmış hediye kutuları.
              Seçimden teslimata tek ekip, tek muhatap.
            </p>
            <div className="hero-actions">
              <button className="btn btn-dark" onClick={() => go('collection')}>Koleksiyonu keşfedin <ArrowUpRight size={18} /></button>
              <button className="btn btn-ghost" onClick={() => go('contact-form')}>Teklif alın</button>
            </div>
          </div>
          <div className="hero-media">
            <div className="hero-arch" data-parallax>
              <Pic name="hero" eager sizes="(max-width:820px) 88vw, 56vw" alt="Kraft kâğıtla sarılmış, çizgili ipli bir hediye paketini iki elle tutan kişi" />
            </div>
            <Stamp />
          </div>
        </section>

        <div className="feature-band" data-reveal>
          <ul className="hero-features">
            {FEATURES.map((f) => (<li key={f.title}><strong>{f.title}</strong><span>{f.text}</span></li>))}
          </ul>
        </div>

        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[0, 1].map((k) => (
              <div className="ticker-group" key={k}>
                {['Size özel tasarım', 'Elle paketleme', 'Zamanında teslimat', 'Marka kimliğine uyum', 'Düşünülmüş detaylar'].map((t) => (
                  <span key={t}>{t}<i>✳</i></span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ---- neden littlebirdbox ---- */}
        <section className="intro section" id="corporate">
          <div className="intro-label" data-reveal><span className="eyebrow">01 — Neden Littlebirdbox</span><span className="rule" /></div>
          <div className="intro-media" data-reveal="mask" data-parallax>
            <Pic name="intro-team" sizes="(max-width:820px) 100vw, 34vw" alt="Atölye masasında yeşil saten kurdeleyi kraft kâğıtlı bir hediye kutusuna bağlayan eller" />
          </div>
          <div className="intro-body" data-reveal>
            <h2 data-reveal="words"><Words>Unutulmayan bir hediye, <em>düşünüldüğünü</em> hissettirir.</Words></h2>
            <p>
              Yoğun bir iş dünyasında insanların hatırladığı şey, kutunun içindekinden çok kendilerini nasıl hissettikleridir.
              Markanızı, alıcıyı ve vesileyi birlikte dinliyor; ona göre ürün seçiyor, tasarlıyor ve paketliyoruz.
            </p>
            <p>İster on kişilik bir yönetim ekibi, ister yüzlerce kişilik bir lansman olsun; her projeyi baştan sona aynı titizlikle yürütüyoruz.</p>
            <button className="text-link" onClick={() => go('process')}>Çalışma şeklimizi görün <ArrowUpRight size={16} /></button>
          </div>
        </section>

        <section className="craft">
          <figure className="craft-card craft-large" data-reveal="mask" data-parallax>
            <Pic name="craft-hand" sizes="(max-width:820px) 100vw, 46vw" alt="Kraft kâğıtlı, kırmızı beyaz ipli hediye kutusunu iki elle tutan kişi" />
            <figcaption><span>01</span><h3>Elle hazırlanır</h3></figcaption>
          </figure>
          <figure className="craft-card" data-reveal="mask" data-parallax>
            <Pic name="craft-knit" sizes="(max-width:820px) 50vw, 24vw" alt="Siyah kâğıda sarılı kutular üzerinde altın saten kurdeleler" />
            <figcaption><span>02</span><h3>Seçilmiş malzemeler</h3></figcaption>
          </figure>
          <div className="craft-card craft-text" data-reveal>
            <span>03</span>
            <div className="asterisk" aria-hidden="true">✳</div>
            <h3>Ayrıntıda <em>kalite.</em></h3>
            <p>Kutuyu açtığınız ilk saniyeden son detaya kadar.</p>
          </div>
        </section>

        {/* ---- süreç ---- */}
        <section className="process section" id="process">
          <div className="section-head" data-reveal>
            <p className="eyebrow">02 — Süreç</p>
            <h2 data-reveal="words"><Words>Fikirden teslimata, <em>üç adım.</em></Words></h2>
            <p className="sub">Her aşamada yanınızda, tek bir muhatapla ilerliyoruz.</p>
          </div>
          <div className="process-grid">
            <div className="process-media" data-reveal="mask" data-parallax>
              <Pic name="process-wrap" sizes="(max-width:820px) 100vw, 34vw" alt="Ofis masasında, yeşil ve altın kurdeleli kraft kâğıtlı hediye kutusunun iki kişi arasında teslim edilişi" />
            </div>
            <ol className="steps">
              {STEPS.map((s) => (
                <li key={s.n} data-reveal>
                  <span className="step-n">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="sectors section-sm">
          <div className="section-head" data-reveal>
            <p className="eyebrow">Her sektöre uyarlanır</p>
            <h2 data-reveal="words"><Words>Her sektörün kendi <em>dili</em> var.</Words></h2>
          </div>
          <ul className="sector-list" data-reveal>
            {SECTORS.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </section>

        {/* ---- koleksiyon ---- */}
        <section className="collection section" id="collection">
          <div className="section-head split" data-reveal>
            <div>
              <p className="eyebrow">03 — Koleksiyon</p>
              <h2 data-reveal="words"><Words>Hazır <em>konseptler.</em></Words></h2>
              <p className="sub">Beğendiklerinizi listenize ekleyin; içeriğini markanıza göre birlikte şekillendirelim.</p>
            </div>
            <button className="btn btn-outline" onClick={() => setDrawer(true)}>Teklif listem ({quote.length}) <ArrowUpRight size={16} /></button>
          </div>

          <div className="toolbar">
            <label className="search">
              <Search size={18} strokeWidth={1.6} />
              <input ref={searchRef} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Koleksiyonda ara…" aria-label="Koleksiyonda ara" />
              {query && <button type="button" onClick={() => setQuery('')} aria-label="Aramayı temizle"><X size={16} /></button>}
            </label>
            <div className="chips" role="tablist" aria-label="Kategoriler">
              {CATEGORIES.map((c) => (
                <button key={c} role="tab" aria-selected={active === c} className={active === c ? 'active' : ''} onClick={() => setActive(c)}>{c}</button>
              ))}
            </div>
          </div>

          <div className="product-grid">
            {visible.map((p, i) => {
              const added = inQuote(p.id);
              return (
                <article className="product" key={p.id} style={{ '--d': `${Math.min(i, 5) * 60}ms` }}>
                  <div className="product-media">
                    <button className="product-open" onClick={() => setDetailId(p.id)} aria-label={`${p.name} detaylarını aç`} />
                    <Pic name={p.img} sizes="(max-width:560px) 46vw, (max-width:1100px) 30vw, 27vw" alt={p.name} />
                    <span className="product-hint" aria-hidden="true">İncele <ArrowUpRight size={15} /></span>
                    {p.tag && <span className="product-tag">{p.tag}</span>}
                    <button className={`add-pill ${added ? 'on' : ''}`} onClick={() => toggle(p.id)} aria-pressed={added} aria-label={added ? `${p.name} listeden çıkar` : `${p.name} listeye ekle`}>
                      {added ? <Check size={16} /> : <Plus size={16} />}
                      <span>{added ? 'Listede' : 'Listeye ekle'}</span>
                    </button>
                  </div>
                  <div className="product-info">
                    <p className="product-cat">{p.cat[0]}</p>
                    <h3><button className="product-title" onClick={() => setDetailId(p.id)}>{p.name}</button></h3>
                    <p className="product-note">{p.note}</p>
                  </div>
                </article>
              );
            })}
          </div>

          {visible.length === 0 && (
            <div className="empty">
              <p>Aramanıza uygun bir konsept bulamadık.</p>
              <button className="text-link" onClick={() => { setActive(ALL); setQuery(''); }}>Filtreleri temizle</button>
            </div>
          )}

          <div className="catalog-foot">
            <span>{visible.length} konsept gösteriliyor</span>
            <button className="text-link" onClick={() => { setActive(ALL); setQuery(''); }}>Tümünü göster <ArrowRight size={16} /></button>
          </div>
        </section>

        {/* ---- çağrı ---- */}
        <section className="cta" id="contact">
          <span className="cta-mark" aria-hidden="true">✳</span>
          <p className="eyebrow">Birlikte başlayalım</p>
          <h2 data-reveal="words"><Words>Aklınızda bir proje mi var? <em>Birlikte</em> tasarlayalım.</Words></h2>
          <p className="cta-sub">Brifinizi paylaşın, kısa sürede dönüş yapalım.</p>
          <button className="btn btn-light" onClick={() => go('contact-form')}>Brif gönderin <ArrowUpRight size={18} /></button>
        </section>

        <section className="contact section" id="contact-form">
          <div className="contact-copy" data-reveal>
            <p className="eyebrow">04 — İletişim</p>
            <h2 data-reveal="words"><Words>Konuşalım.</Words></h2>
            <p className="sub">Projenizden kısaca bahsedin. Size en kısa sürede dönüş yapalım.</p>
            <ul className="contact-details">
              <li><Mail size={18} /> <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
              <li><Phone size={18} /> <a href={CONTACT.phoneHref}>{CONTACT.phone}</a></li>
              <li><MapPin size={18} /> {CONTACT.city}</li>
            </ul>
          </div>
          <form data-reveal onSubmit={submitForm}>
            {status === 'sent' || status === 'mail' ? (
              <div className="success" role="status">
                <span className="success-icon"><Check size={26} /></span>
                <h3>{status === 'sent' ? 'Mesajınız bize ulaştı.' : 'Mesajınız hazır.'}</h3>
                <p>
                  {status === 'sent'
                    ? 'Teşekkürler. Brifinizi inceleyip en kısa sürede size dönüş yapacağız.'
                    : 'E-posta uygulamanız hazır mesajla açıldı. Göndere basarak talebinizi bize iletebilirsiniz. Açılmadıysa doğrudan yukarıdaki adrese yazabilirsiniz.'}
                </p>
                <button type="button" className="text-link" onClick={() => setStatus('idle')}>Yeni mesaj yazın</button>
              </div>
            ) : (
              <>
                <div className="form-row">
                  <label>Adınız<input required name="name" autoComplete="name" placeholder="Ad Soyad" /></label>
                  <label>Şirketiniz<input name="company" autoComplete="organization" placeholder="Şirket adı" /></label>
                </div>
                <label>E-posta<input required type="email" name="email" autoComplete="email" inputMode="email" placeholder="ornek@sirket.com" /></label>
                {quote.length > 0 && (
                  <div className="selected">
                    <span>Listenizdeki konseptler</span>
                    <ul>{quote.map((p) => <li key={p.id}>{p.name}{p.qty ? ` · ${p.qty} kutu` : ''}</li>)}</ul>
                  </div>
                )}
                <label>Projeniz<textarea required name="message" rows="4" placeholder="Kaç kişiye, hangi vesileyle, hangi tarihte hediye göndermek istiyorsunuz?" /></label>
                {status === 'error' && <p className="form-error" role="alert">Mesaj gönderilemedi. Lütfen tekrar deneyin ya da {CONTACT.email} adresine yazın.</p>}
                <button className="btn btn-dark" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Gönderiliyor…' : <>Mesajı gönderin <ArrowUpRight size={18} /></>}</button>
              </>
            )}
          </form>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-top">
          <Logo light />
          <p className="footer-tag">Düşünülmüş hediyeler, <em>özenle teslim.</em></p>
          <nav className="footer-nav" aria-label="Alt menü">
            <button onClick={() => go('corporate')}>Neden Littlebirdbox</button>
            <button onClick={() => go('process')}>Süreç</button>
            <button onClick={() => go('collection')}>Koleksiyon</button>
            <button onClick={() => go('contact-form')}>İletişim</button>
          </nav>
          <div className="socials">
            <a href={`mailto:${CONTACT.email}`} aria-label="E-posta"><Mail size={18} strokeWidth={1.5} /></a>
            {SOCIALS.filter((s) => s.href).map((s) => {
              const Icon = SOCIAL_ICONS[s.key];
              return <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}><Icon size={18} strokeWidth={1.5} /></a>;
            })}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Littlebirdbox. Tüm hakları saklıdır.</span>
          <span>Fotoğraflar: Unsplash</span>
        </div>
      </footer>

      {/* mobil: sabit teklif çubuğu */}
      {quote.length > 0 && !drawer && (
        <button className="quote-bar" onClick={() => setDrawer(true)}>
          <span><Gift size={18} strokeWidth={1.6} /> {quote.length} konsept seçtiniz</span>
          <span>Listeyi aç <ArrowUpRight size={16} /></span>
        </button>
      )}

      {/* teklif çekmecesi */}
      <div className={`overlay ${drawer ? 'open' : ''}`} onClick={() => setDrawer(false)} aria-hidden={!drawer}>
        <aside className="drawer" role="dialog" aria-modal="true" aria-label="Teklif listesi" onClick={(e) => e.stopPropagation()}>
          <div className="drawer-head">
            <div><p className="eyebrow">Birlikte tasarlayalım</p><h2>Teklif listem <span>({quote.length})</span></h2></div>
            <button className="icon-btn" onClick={() => setDrawer(false)} aria-label="Kapat"><X size={22} /></button>
          </div>
          {quote.length === 0 ? (
            <div className="drawer-empty">
              <div aria-hidden="true">✳</div>
              <h3>Listeniz henüz boş.</h3>
              <p>Beğendiğiniz hediye konseptlerini ekleyin; size özel bir proje önerisi hazırlayalım.</p>
              <button className="btn btn-dark" onClick={() => go('collection')}>Koleksiyonu keşfedin <ArrowRight size={16} /></button>
            </div>
          ) : (
            <>
              <ul className="drawer-items">
                {quote.map((p) => (
                  <li className="drawer-item" key={p.id}>
                    <img src={`${BASE}images/${p.img}-400.webp`} alt="" width="400" height="500" loading="lazy" decoding="async" />
                    <div>
                      <h3>{p.name}</h3>
                      <p>{p.cat[0]}</p>
                      <small className="drawer-meta">{describe(p) || 'Adet ve seçenek belirtilmedi'}</small>
                      <div className="drawer-btns">
                        <button onClick={() => editFromDrawer(p.id)}>Düzenle</button>
                        <button onClick={() => toggle(p.id)}><Trash2 size={14} /> Çıkar</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="drawer-bottom">
                <p>{quote.length} konsept seçtiniz. Teklif talebinizi iletmek için iletişim formuna geçin.</p>
                <button className="btn btn-dark" onClick={() => go('contact-form')}>Teklif isteyin <ArrowUpRight size={18} /></button>
              </div>
            </>
          )}
        </aside>
      </div>

      {detail && (
        <ProductModal
          product={detail}
          list={detailList}
          item={items.find((it) => it.id === detail.id)}
          onClose={() => setDetailId(null)}
          onNav={navDetail}
          onOpen={setDetailId}
          onSave={saveItem}
          onRemove={removeItem}
        />
      )}
    </>
  );
}
