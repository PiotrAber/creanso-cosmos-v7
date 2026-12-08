(() => {
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
   * 1. SILKY APPLE SCROLL REVEAL & SUBTLE HERO PARALLAX
   * ====================================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' },
    );
    revealEls.forEach((el) => io.observe(el));
  }

  // Restrained, weighted 3D rotation & tilt of the transparent hero sculpture
  // Desktop: cursor-driven micro-tilt + subtle reactive refraction glow (never overlapping CTA above)
  // Mobile/touch: smooth scroll-driven axial rotation & sculptural tilt
  const heroSection = document.getElementById('start');
  const heroMedia = document.getElementById('hero-media');
  const heroVisual = document.getElementById('hero-visual-img');

  if (heroSection && heroMedia && heroVisual && !prefersReduced) {
    const finePointer = matchMedia('(pointer: fine) and (hover: hover)');
    const current = { rx: 0, ry: 0, rz: 0, tx: 0, ty: 0, s: 1, gx: 38, gy: 44 };
    const target = { rx: 0, ry: 0, rz: 0, tx: 0, ty: 0, s: 1, gx: 38, gy: 44 };
    let pointerActive = false;
    let pointerNx = 0;
    let pointerNy = 0;
    let rafId = null;

    function computeTargets() {
      const heroRect = heroSection.getBoundingClientRect();
      const maxScroll = Math.max(heroRect.height * 0.85, 420);
      const scrollP = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      if (finePointer.matches) {
        // Desktop: restrained Apple-grade angles (preserves 3D solidity, never clips/overlaps top CTA)
        const pRx = pointerActive ? -pointerNy * 8 : 0;
        const pRy = pointerActive ? pointerNx * 11 : 0;
        const pRz = pointerActive ? pointerNx * 5.5 : 0;
        const pTx = pointerActive ? pointerNx * 10 : 0;

        target.rx = pRx - scrollP * 5;
        target.ry = pRy + Math.sin(scrollP * Math.PI) * 6;
        target.rz = pRz + scrollP * 14;
        target.tx = pTx;
        target.ty = Math.max(0, scrollP * 14);
        target.s = 1 + (pointerActive ? 0.02 : 0) + scrollP * 0.02;
        target.gx = 38 + (pointerActive ? pointerNx * 18 : 0);
        target.gy = 44 + (pointerActive ? pointerNy * 16 : 0);
      } else {
        // Mobile / touch: smooth axial spin + subtle depth sweep on scroll
        target.rx = Math.sin(scrollP * Math.PI) * -7;
        target.ry = Math.sin(scrollP * Math.PI * 1.2) * 12;
        target.rz = scrollP * 22;
        target.tx = 0;
        target.ty = scrollP * 10;
        target.s = 1 + scrollP * 0.04;
        target.gx = 38 + Math.sin(scrollP * Math.PI) * 16;
        target.gy = 44 + scrollP * 14;
      }
      startLoop();
    }

    function step() {
      const ease = 0.08;
      let moving = false;
      for (const k of ['rx', 'ry', 'rz', 'tx', 'ty', 's', 'gx', 'gy']) {
        const diff = target[k] - current[k];
        if (Math.abs(diff) > 0.004) {
          current[k] += diff * ease;
          moving = true;
        } else {
          current[k] = target[k];
        }
      }

      heroVisual.style.transform =
        `translate3d(${current.tx.toFixed(2)}px, ${current.ty.toFixed(2)}px, 0) ` +
        `rotateX(${current.rx.toFixed(2)}deg) ` +
        `rotateY(${current.ry.toFixed(2)}deg) ` +
        `rotateZ(${current.rz.toFixed(2)}deg) ` +
        `scale(${current.s.toFixed(4)})`;

      heroMedia.style.setProperty('--glow-x', `${current.gx.toFixed(1)}%`);
      heroMedia.style.setProperty('--glow-y', `${current.gy.toFixed(1)}%`);

      if (moving) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    }

    function startLoop() {
      if (rafId === null) rafId = requestAnimationFrame(step);
    }

    heroSection.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const rect = heroSection.getBoundingClientRect();
      pointerNx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      pointerNy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      pointerActive = true;
      computeTargets();
    });

    heroSection.addEventListener('pointerleave', () => {
      pointerActive = false;
      pointerNx = 0;
      pointerNy = 0;
      computeTargets();
    });

    window.addEventListener('scroll', computeTargets, { passive: true });
    window.addEventListener('resize', computeTargets, { passive: true });
    computeTargets();
  }

  // Segmented bar active highlight as user scrolls through chapters
  const segBar = document.querySelector('.segmented-bar');
  const segLinks = Array.from(document.querySelectorAll('.seg-link'));
  const chapters = ['praca-biura', 'sprzedaz', 'marketing', 'obsluga-i-operacje']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveSeg(href) {
    segLinks.forEach((a) => {
      const active = a.getAttribute('href') === href;
      a.classList.toggle('is-active', active);
      if (active && segBar && segBar.scrollWidth > segBar.clientWidth) {
        const targetLeft = a.offsetLeft - (segBar.clientWidth - a.offsetWidth) / 2;
        segBar.scrollTo({ left: Math.max(0, targetLeft), behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    });
  }

  segLinks.forEach((a) => {
    a.addEventListener('click', () => setActiveSeg(a.getAttribute('href')));
  });

  if (segLinks.length && chapters.length && 'IntersectionObserver' in window) {
    const chapIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSeg(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px' },
    );
    chapters.forEach((c) => chapIo.observe(c));
  }

  /* ========================================================================
   * 2. APPLE INTELLIGENCE INTERACTIVE FEATURE SHEETS (ALL 16 EXAMPLES)
   * ====================================================================== */
  const DEMOS = {
    'praca-biurowa': {
      area: 'Praca biura',
      title: 'Praca biurowa',
      desc: 'AI odczytuje z maili i PDF‑ów kwoty, terminy i numery dokumentów. Uzupełnia tabelę, a brakujące dane oznacza do sprawdzenia.',
      time: '24 min → 38 sek.',
      inputLabel: 'Mail z załącznikiem PDF przed użyciem AI',
      raw: 'Od: rozliczenia@stalmet.pl · Załącznik: FV_0841_2026.pdf\n\n„Przesyłamy fakturę nr FV/2026/0841 na kwotę 18 450,00 zł netto. Termin płatności: 22.12.2026. Numer zamówienia MPK prosimy uzupełnić po Państwa stronie.”',
      human: 'Pracownik przegląda oznaczone braki i zatwierdza wpis jednym kliknięciem.',
      outputs: [
        { title: 'Wiersz w tabeli uzupełniony automatycznie', desc: 'FV/2026/0841 · 18 450 zł netto · 22 693,50 zł brutto · termin 22.12.2026', tag: 'Uzupełniono', kind: 'ok' },
        { title: 'Brakujący numer zamówienia (MPK)', desc: 'Pole oznaczone do sprawdzenia przez pracownika przed przekazaniem do księgowości.', tag: 'Do kontroli', kind: 'warn' },
        { title: 'Link do dokumentu źródłowego', desc: 'Bezpośrednie odniesienie do strony 1 załącznika FV_0841_2026.pdf.', tag: 'Źródło', kind: 'neutral' },
      ],
    },
    'baza-wiedzy': {
      area: 'Praca biura',
      title: 'Firmowa baza wiedzy',
      desc: 'Pracownik pyta o warunki dostawy albo parametry produktu. AI wyszukuje odpowiedź w firmowych dokumentach i podaje link do źródła.',
      time: '18 min → 9 sek.',
      inputLabel: 'Pytanie pracownika',
      raw: '„Jakie są warunki bezpłatnej dostawy paletowej dla modelu X-420 Pro przy zamówieniu do Niemiec? Klient czeka na potwierdzenie.”',
      human: 'Każda odpowiedź wskazuje konkretny dokument i stronę w firmowej bazie.',
      outputs: [
        { title: 'Odpowiedź z aktualnej dokumentacji', desc: 'Bezpłatna dostawa paletowa do DACH od 4 500 EUR netto. Czas realizacji modelu X-420 Pro: 4 dni robocze (DAP).', tag: 'Znaleziono', kind: 'ok' },
        { title: 'Wyjątek w warunkach dostawy', desc: 'Dla dostaw z windą lub na wyspy obowiązuje dopłata 85 EUR.', tag: 'Uwaga', kind: 'warn' },
        { title: 'Źródła firmowe', desc: 'Polityka_Logistyczna_2026.pdf (§3.2, str. 7) oraz Karta_X420Pro.pdf (str. 2).', tag: '2 linki', kind: 'neutral' },
      ],
    },
    'raport-tygodniowy': {
      area: 'Praca biura',
      title: 'Raport tygodniowy',
      desc: 'System zbiera wyniki z CRM i arkuszy. AI wskazuje zmiany względem poprzedniego tygodnia i podaje liczby, na których opiera podsumowanie.',
      time: '95 min → 45 sek.',
      inputLabel: 'Rozproszone dane z CRM i arkuszy',
      raw: 'HubSpot CRM (42 otwarte szanse) + Arkusz_Sprzedaz_W49.xlsx + Koszty_Ads.csv.\nPorównanie: tydzień 49 względem tygodnia 48.',
      human: 'Każdy wniosek jest podlinkowany do konkretnej komórki i raportu źródłowego.',
      outputs: [
        { title: 'Wzrost wartości zamkniętej o 11%', desc: 'Nowe leady: 34 (+17%) · Wysłane oferty: 19 (+5%) · Zamknięte: 148 000 zł.', tag: 'Tydz./tydz.', kind: 'ok' },
        { title: 'Wydłużony czas przygotowania ofert', desc: 'Średni czas wyceny wzrósł z 1,4 dnia do 3,1 dnia (6 zapytań czeka ponad 48 godz.).', tag: 'Zmiana', kind: 'warn' },
        { title: 'Liczby źródłowe w załączniku', desc: 'Zestawienie z dokładnym wskazaniem zakładek w arkuszu i filtrów CRM.', tag: 'Źródła', kind: 'neutral' },
      ],
    },
    'wdrozenie-pracownika': {
      area: 'Praca biura',
      title: 'Wdrożenie pracownika',
      desc: 'Z firmowych procedur AI przygotowuje plan pierwszego tygodnia dla nowego pracownika, z zadaniami i linkami do instrukcji.',
      time: '120 min → 55 sek.',
      inputLabel: 'Rola i dokumenty wewnętrzne',
      raw: 'Nowa osoba: Młodszy Opiekun Klienta B2B · Start w poniedziałek.\nMateriały: Handbook_Firmowy.pdf, Instrukcja_CRM.docx, Standard_Ofert.pdf.',
      human: 'Opiekun wdrożenia akceptuje plan i udostępnia go nowej osobie.',
      outputs: [
        { title: 'Dzień 1–2: Narzędzia, dostępy i standardy', desc: 'Konfiguracja poczty i CRM, przegląd zasad komunikacji oraz 4 linki do krótkich instrukcji.', tag: 'Start', kind: 'ok' },
        { title: 'Dzień 3–4: Praca na przykładach', desc: 'Analiza 5 zrealizowanych ofert, pierwsze zadanie w CRM oraz checklista pytań do klienta.', tag: 'Praktyka', kind: 'neutral' },
        { title: 'Dzień 5: Podsumowanie tygodnia', desc: 'Agenda 30-minutowej rozmowy z liderem i lista dostępów do potwierdzenia.', tag: 'Checklista', kind: 'warn' },
      ],
    },
    'ofertowanie': {
      area: 'Sprzedaż',
      title: 'Ofertowanie',
      desc: 'AI łączy wymagania klienta z firmowym cennikiem. Handlowiec dostaje szkic oferty i listę pytań, które warto dodatkowo zadać.',
      time: '50 min → 48 sek.',
      inputLabel: 'Zapytanie od klienta',
      raw: '„Potrzebujemy 12 skanerów magazynowych z integracją ERP i szkoleniem dla 8 osób w Warszawie. Chcemy ruszyć w styczniu. Nie wiemy jeszcze, czy wymagany będzie serwis 24/7.”',
      human: 'Handlowiec decyduje o marży, doprecyzowuje detale i wysyła ofertę.',
      outputs: [
        { title: 'Szkic oferty w 2 wariantach wg cennika', desc: 'Standard: 42 800 zł netto · Plus (SLA 24/7): 49 600 zł netto (z rabatem wolumenowym 5%).', tag: 'Szkic oferty', kind: 'ok' },
        { title: 'Pytania, które warto dodatkowo zadać', desc: '1) Jaka wersja ERP?  2) Czy magazyn ma pełne Wi-Fi?  3) Oczekiwany czas reakcji serwisu?', tag: '3 pytania', kind: 'warn' },
        { title: 'Propozycja wiadomości do klienta', desc: 'Krótki, rzeczowy mail z podsumowaniem opcji i propozycją krótkiej rozmowy.', tag: 'Wiadomość', kind: 'neutral' },
      ],
    },
    'szanse-sprzedazowe': {
      area: 'Sprzedaż',
      title: 'Szanse sprzedażowe',
      desc: 'AI wyszukuje w uzgodnionych źródłach np. firmy otwierające nowe placówki. Dostajesz listę z powodami dopasowania i linkami do źródeł.',
      time: '180 min → 2 min',
      inputLabel: 'Kryteria wyszukiwania',
      raw: 'Firmy produkcyjne i logistyczne w Polsce (50–300 osób), które ogłaszają otwarcie nowej hali, placówki lub rozbudowę zespołu operacyjnego.',
      human: 'Handlowcy kontaktują się wyłącznie z firmami o potwierdzonym powodzie dopasowania.',
      outputs: [
        { title: 'NordPack Logistics — wysokie dopasowanie', desc: 'Ogłosiła otwarcie nowego centrum dystrybucyjnego pod Wrocławiem (4 200 m²) i rekrutuje 6 osób do obsługi.', tag: 'Źródło', kind: 'ok' },
        { title: 'Kama-Tech Metal — wysokie dopasowanie', desc: 'Komunikat o rozbudowie linii produkcyjnej w Q1 2027 (link do artykułu i wpisu KRS).', tag: 'Źródło', kind: 'ok' },
        { title: 'Rzeczowy kontekst pierwszego kontaktu', desc: 'Dwa zdania wprowadzenia oparte na konkretnym zdarzeniu w firmie klienta.', tag: 'Kontekst', kind: 'neutral' },
      ],
    },
    'zapytania-crm': {
      area: 'Sprzedaż',
      title: 'Nowe zapytania w CRM',
      desc: 'AI odczytuje z maila lub formularza nazwę firmy, zakres i termin. Tworzy zgłoszenie w CRM i kieruje je do właściwego pracownika według ustalonych reguł.',
      time: '14 min → 12 sek.',
      inputLabel: 'Wiadomość z formularza',
      raw: 'Od: anna.kowalska@medgroup.pl\n„Szukamy partnera do usprawnienia obsługi zgłoszeń dla 4 klinik w Małopolsce. Chcemy porozmawiać do piątku.”',
      human: 'Opiekun otrzymuje kompletny wpis w CRM bez ręcznego przepisywania.',
      outputs: [
        { title: 'Utworzono zgłoszenie w CRM', desc: 'Firma: MedGroup (4 placówki) · Zakres: obsługa zgłoszeń · Termin: do piątku.', tag: 'CRM', kind: 'ok' },
        { title: 'Przydział według ustalonych reguł', desc: 'Region Południe + branża medyczna → przydzielono do Marka Nowaka.', tag: 'Routing', kind: 'neutral' },
        { title: 'Podpięty przykład z portfolio', desc: 'Do notatki dołączono link do podobnego projektu (MedSi).', tag: 'Kontekst', kind: 'ok' },
      ],
    },
    'po-spotkaniu': {
      area: 'Sprzedaż',
      title: 'Po spotkaniu z klientem',
      desc: 'Z transkrypcji AI przygotowuje podsumowanie ustaleń, szkic maila i zadania z terminami. Pracownik zatwierdza je przed wysyłką lub zapisem w CRM.',
      time: '32 min → 35 sek.',
      inputLabel: 'Transkrypcja 42-minutowego spotkania',
      raw: '„Do środy podeślemy 20 przykładowych zamówień, a Wy przygotujecie wycenę 3-tygodniowego pilotażu. Budżet musi zatwierdzić dyrektor finansowy 18.12.”',
      human: 'Nic nie wychodzi automatycznie — pracownik zatwierdza maila i zadania przed zapisem.',
      outputs: [
        { title: 'Podsumowanie ustaleń', desc: 'Pilotaż na 1 linii produktowej (3 tygodnie), decyzja dyrektora finansowego 18.12.', tag: 'Ustalenia', kind: 'ok' },
        { title: 'Zadania z terminami', desc: 'Klient: 20 próbek do środy 14:00 · Zespół: kosztorys pilotażu do piątku 12:00.', tag: '2 zadania', kind: 'neutral' },
        { title: 'Szkic maila podsumowującego', desc: 'Gotowa, przejrzysta wiadomość oczekująca na Twoją akceptację.', tag: 'Do wysłania', kind: 'warn' },
      ],
    },
    'przetargi': {
      area: 'Sprzedaż',
      title: 'Przetargi',
      desc: 'AI wyciąga z dokumentacji terminy, wymagane załączniki i kryteria. Zespół dostaje checklistę oraz linki do odpowiednich fragmentów.',
      time: '150 min → 75 sek.',
      inputLabel: 'Dokumentacja postępowania (SWZ, 48 stron)',
      raw: 'SWZ_Postepowanie_ZP-44-2026.pdf · §9: Termin składania ofert: 19.12.2026 godz. 10:00. Wadium: 25 000 zł. Kryteria: Cena 60%, Doświadczenie 25%, Czas reakcji 15%.',
      human: 'Zespół przetargowy szybko sprawdza cytowane paragrafy bez przekopywania 48 stron.',
      outputs: [
        { title: 'Kluczowe terminy i wadium', desc: 'Pytania do 12.12 · Wadium 25 000 zł do 19.12 (09:59) · Otwarcie 19.12 o 10:30 [§9, str. 14].', tag: 'Terminy', kind: 'ok' },
        { title: 'Checklista 7 wymaganych załączników', desc: 'Formularz ofertowy, JEDZ, wykaz 2 wdrożeń >150 tys. zł, polisa OC 500 tys. zł [§11, str. 19].', tag: 'Checklista', kind: 'neutral' },
        { title: 'Punkty wymagające uwagi', desc: 'Podpis kwalifikowany wszystkich członków konsorcjum i kara 0,3%/dzień [§16, str. 31].', tag: 'Uwaga', kind: 'warn' },
      ],
    },
    'utkniete-szanse': {
      area: 'Sprzedaż',
      title: 'Szanse, które utknęły w CRM',
      desc: 'System wyszukuje otwarte szanse bez ustalonego następnego kroku. AI podsumowuje ostatni kontakt i przygotowuje szkic wiadomości.',
      time: '40 min → 28 sek.',
      inputLabel: 'Otwarte szanse bez aktywności',
      raw: 'Wykryto 5 otwartych spraw bez kolejnego kroku (>18 dni). Przykład: TechBud S.A. (85 000 zł) — ostatnia notatka 19.11: „wrócimy po zarządzie”.',
      human: 'Handlowiec przegląda listę i decyduje, do których klientów wrócić.',
      outputs: [
        { title: 'Kontekst ostatniego kontaktu', desc: 'Zakres techniczny zaakceptowany 19.11, oczekiwanie na decyzję zarządu — 19 dni bez kontaktu.', tag: '19 dni', kind: 'warn' },
        { title: 'Szkic krótkiej wiadomości', desc: '„Panie Tomaszu, wracam do naszych ustaleń z 19.11 — czy zarząd zdecydował już o starcie w styczniu?”', tag: 'Szkic', kind: 'ok' },
        { title: 'Proponowane zadanie w CRM', desc: 'Telefon kontrolny na czwartek 10:30 po akceptacji opiekuna.', tag: 'CRM', kind: 'neutral' },
      ],
    },
    'marketing-tresci': {
      area: 'Marketing',
      title: 'Marketing i treści',
      desc: 'Na podstawie wytycznych marki, AI proponuje tematy i przygotowuje pierwsze wersje postów do social mediów, newsletterów i artykułów na blog. Zespół sprawdza i dopracowuje treści przed publikacją.',
      time: '110 min → 3 min',
      inputLabel: 'Wytyczne marki i notatka z projektu',
      raw: 'Wytyczne_Marki_B2B.pdf + krótka notatka o skróceniu czasu ofertowania u klienta produkcyjnego.',
      human: 'Zespół redaguje i dopracowuje pierwsze wersje — nigdy nie zaczyna od pustej kartki.',
      outputs: [
        { title: '3 propozycje tematów na ten tydzień', desc: '1) Gdzie ucieka czas w ofertowaniu B2B  2) Test AI na 20 plikach przed wdrożeniem  3) Porządek w CRM.', tag: 'Tematy', kind: 'neutral' },
        { title: 'Pierwsza wersja posta na LinkedIn', desc: 'Konkretny wstęp, 3 krótkie punkty z liczbami i spokojne zakończenie w stylu marki.', tag: 'Szkic', kind: 'ok' },
        { title: 'Zgodność z tonem komunikacji', desc: 'Pominięto puste hasła z listy wykluczeń; zaznaczono miejsce na autorski komentarz.', tag: 'Sprawdzone', kind: 'warn' },
      ],
    },
    'prezentacje': {
      area: 'Marketing',
      title: 'Przygotowywanie prezentacji',
      desc: 'Z notatek i danych AI układa kolejność slajdów, proponuje nagłówki i przygotowuje notatki dla prezentera. Zespół dostaje edytowalny szkic w firmowym szablonie, sprawdza dane i dopracowuje przekaz.',
      time: '140 min → 4 min',
      inputLabel: 'Notatki ze spotkania i dane liczbowe',
      raw: '2 strony notatek roboczych + 4 wykresy wyników.\nCel: 10-slajdowa prezentacja dla klienta przemysłowego w firmowym szablonie.',
      human: 'Edytowalny plik w firmowym szablonie gotowy do weryfikacji danych przez zespół.',
      outputs: [
        { title: 'Kolejność i nagłówki 10 slajdów', desc: 'Od kontekstu i kosztu procesu, przez architekturę i harmonogram, po szacunek oszczędności.', tag: 'Struktura', kind: 'ok' },
        { title: 'Notatki dla prezentera', desc: 'Krótkie tezy do wypowiedzenia na każdym slajdzie i odpowiedzi na typowe pytania.', tag: 'Notatki', kind: 'neutral' },
        { title: '2 liczby do potwierdzenia', desc: 'Na slajdzie 6 i 8 oznaczono wskaźniki wymagające wpisania aktualnej stawki klienta.', tag: 'Do weryfikacji', kind: 'warn' },
      ],
    },
    'analiza-opinii': {
      area: 'Marketing',
      title: 'Analiza opinii klientów',
      desc: 'AI grupuje powtarzające się uwagi z ankiet, rozmów i zgłoszeń. Zespół dostaje listę problemów z przykładami wypowiedzi klientów.',
      time: '160 min → 42 sek.',
      inputLabel: '240 wypowiedzi z ankiet i zgłoszeń',
      raw: '184 odpowiedzi NPS + 56 transkrypcji rozmów z biurem obsługi z ostatniego kwartału.',
      human: 'Każda grupa problemów jest poparta dosłownymi cytatami klientów.',
      outputs: [
        { title: 'Czas oczekiwania na status wysyłki (38% uwag)', desc: '„Sam towar świetny, ale musiałem dwa razy dzwonić, kiedy przyjedzie kurier.”', tag: '38% uwag', kind: 'warn' },
        { title: 'Czytelność faktur zbiorczych (21% uwag)', desc: '„Księgowość prosi o numer zamówienia klienta w osobnej kolumnie.”', tag: '21% uwag', kind: 'neutral' },
        { title: 'Najczęściej chwalone atuty (64% opinii)', desc: 'Szybkość pierwszego kontaktu i jakość wsparcia technicznego.', tag: 'Atut marki', kind: 'ok' },
      ],
    },
    'zamowienia-dostawy': {
      area: 'Obsługa klienta i operacje',
      title: 'Zamówienia i dostawy',
      desc: 'System pobiera status zamówienia i termin dostawy. AI przygotowuje szkic odpowiedzi dla klienta i wskazuje dane, które warto potwierdzić.',
      time: '12 min → 15 sek.',
      inputLabel: 'Pytanie klienta o dostawę',
      raw: '„Dzień dobry, czy zamówienie #ZAM-4491 dotrze przed czwartkiem? Mamy ekipę montażową umówioną na piątek rano.”',
      human: 'Konsultant sprawdza wskazany detal i wysyła gotową odpowiedź.',
      outputs: [
        { title: 'Status pobrany z ERP i przewoźnika', desc: 'Zamówienie #ZAM-4491 spakowane dziś, planowana dostawa: środa 10:00–14:00.', tag: 'ERP', kind: 'ok' },
        { title: 'Szkic odpowiedzi dla klienta', desc: 'Uprzejma wiadomość z numerem przesyłki i potwierdzeniem dostawy przed czwartkiem.', tag: 'Szkic', kind: 'neutral' },
        { title: 'Dane warte potwierdzenia', desc: 'Zweryfikuj numer telefonu osoby odbierającej oraz dostępność rampy na budowie.', tag: 'Potwierdź', kind: 'warn' },
      ],
    },
    'reklamacje-serwis': {
      area: 'Obsługa klienta i operacje',
      title: 'Reklamacje i serwis',
      desc: 'AI porządkuje zgłoszenia i wyszukuje podobne przypadki. Zespół otrzymuje listę informacji, o które trzeba dopytać klienta.',
      time: '28 min → 22 sek.',
      inputLabel: 'Zgłoszenie serwisowe #SRW-881',
      raw: '„Urządzenie Vortex-300 po 20 minutach zgłasza błąd E-14 i wyłącza pompę. Kupione w lutym 2025.”',
      human: 'Serwisant od razu zna podobne przypadki i listę brakujących informacji.',
      outputs: [
        { title: '4 podobne przypadki z archiwum', desc: 'W 3 z 4 spraw błąd E-14 wynikał z zapowietrzenia zaworu po wymianie filtra.', tag: 'Historia', kind: 'ok' },
        { title: 'O co warto dopytać klienta', desc: '1) Czy w ostatnich 14 dniach wymieniano filtr?  2) Numer seryjny  3) Zdjęcie manometru.', tag: '3 pytania', kind: 'warn' },
        { title: 'Status gwarancji', desc: 'Zakup 02.2025 — urządzenie objęte gwarancją do 02.2027.', tag: 'Gwarancja', kind: 'neutral' },
      ],
    },
    'oferty-dostawcow': {
      area: 'Obsługa klienta i operacje',
      title: 'Porównywanie ofert dostawców',
      desc: 'AI zestawia ceny, terminy i warunki dostawy z kilku ofert w jednej tabeli. Zespół zakupów widzi rozbieżności i ceny od różnych dostawców.',
      time: '65 min → 40 sek.',
      inputLabel: '3 oferty w różnych formatach',
      raw: 'Oferta_Dostawca_A.pdf (EUR/paleta) + Cennik_Dostawca_B.xlsx (PLN/szt.) + Mail_Dostawca_C.eml (transport liczony osobno).',
      human: 'Zespół zakupów widzi ujednolicone ceny i różnice w warunkach w jednej tabeli.',
      outputs: [
        { title: 'Porównanie w jednej walucie (PLN / 1000 szt.)', desc: 'Dostawca A: 14 200 zł (7 dni) · Dostawca B: 12 180 zł (18 dni) · Dostawca C: 14 350 zł z transportem (5 dni).', tag: 'Tabela 1:1', kind: 'ok' },
        { title: 'Wykryte rozbieżności warunków', desc: 'Dostawca B jest o 14% tańszy, ale wymaga 50% przedpłaty i ma 2,5× dłuższy termin dostawy.', tag: 'Rozbieżność', kind: 'warn' },
        { title: 'Gotowy punkt do negocjacji', desc: 'Podsumowanie różnic gotowe do rozmowy z Dostawcą A.', tag: 'Zakupy', kind: 'neutral' },
      ],
    },
  };

  const sheet = document.getElementById('demo-sheet');
  const closeBtn = document.getElementById('sheet-close');
  const sheetArea = document.getElementById('sheet-area');
  const sheetTitle = document.getElementById('sheet-title');
  const sheetDesc = document.getElementById('sheet-desc');
  const sheetTime = document.getElementById('sheet-time');
  const sheetInputLabel = document.getElementById('sheet-input-label');
  const sheetRawText = document.getElementById('sheet-raw-text');
  const sheetCards = document.getElementById('sheet-cards');
  const sheetHuman = document.getElementById('sheet-human');
  const sheetBefore = document.getElementById('sheet-before-pane');
  const sheetAfter = document.getElementById('sheet-after-pane');
  const sheetGlow = document.getElementById('sheet-glow-frame');
  const sheetCta = document.getElementById('sheet-cta');
  const sheetSegBtns = document.querySelectorAll('[data-sheet-mode]');
  let lastTrigger = null;

  function setSheetMode(mode) {
    const isAi = mode === 'ai';
    sheetGlow.dataset.mode = mode;
    sheetBefore.hidden = isAi;
    sheetAfter.hidden = !isAi;
    sheetSegBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sheetMode === mode)));
  }

  function openDemo(id, trigger) {
    const demo = DEMOS[id];
    if (!demo || !sheet) return;
    lastTrigger = trigger || document.activeElement;
    sheetArea.textContent = demo.area;
    sheetTitle.textContent = demo.title;
    sheetDesc.textContent = demo.desc;
    sheetTime.textContent = demo.time;
    sheetInputLabel.textContent = demo.inputLabel;
    sheetRawText.textContent = demo.raw;
    sheetHuman.textContent = demo.human;
    sheetCards.innerHTML = demo.outputs
      .map((o) => {
        const itemCls = o.kind === 'warn' ? ' sheet-out-item--warn' : '';
        const pillCls = o.kind === 'ok' ? ' sheet-pill--ok' : o.kind === 'warn' ? ' sheet-pill--warn' : '';
        return `<div class="sheet-out-item${itemCls}"><div><strong>${o.title}</strong><p>${o.desc}</p></div><span class="sheet-pill${pillCls}">${o.tag}</span></div>`;
      })
      .join('');
    setSheetMode('ai');
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => closeBtn.focus());
  }

  function closeDemo() {
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-demo]');
    if (trigger) {
      e.preventDefault();
      openDemo(trigger.dataset.openDemo, trigger);
    }
  });

  sheetSegBtns.forEach((b) => b.addEventListener('click', () => setSheetMode(b.dataset.sheetMode)));
  if (closeBtn) closeBtn.addEventListener('click', closeDemo);
  if (sheetCta) sheetCta.addEventListener('click', closeDemo);
  if (sheet) {
    sheet.addEventListener('click', (e) => {
      if (e.target === sheet) closeDemo();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet && !sheet.hidden) closeDemo();
  });
})();
