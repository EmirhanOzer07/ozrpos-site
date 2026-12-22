/* ============================================================
   OZR POS site davranışları
   Sayfalar JavaScript olmadan da okunur ve bütün bağlantılar çalışır;
   buradaki kod yalnızca kolaylık ekler.

   WhatsApp, telefon ve e-posta bağlantıları doğrudan HTML dosyalarında
   yazılıdır. Değişirse dört sayfada ve 404.html içinde aratıp değiştirin.
   ============================================================ */
(function () {
  "use strict";

  var REPO = "EmirhanOzer07/OZR-Pos";

  function hepsi(secici, kok) {
    return Array.prototype.slice.call((kok || document).querySelectorAll(secici));
  }

  // Son sürüm bilgisi GitHub'dan okunur; her sürümde siteyi değiştirmek gerekmez.
  // Okunamazsa düğmeler HTML'deki "son sürüm" sayfasına gitmeye devam eder.
  function surumBilgisi() {
    if (!document.querySelector(".indir-link, .surum-etiket") || !window.fetch) return;
    fetch("https://api.github.com/repos/" + REPO + "/releases/latest")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rel) {
        if (!rel || !rel.tag_name) return;
        hepsi(".surum-etiket").forEach(function (el) { el.textContent = "Sürüm " + rel.tag_name.replace(/^v/, ""); });
        var tarih = new Date(rel.published_at);
        if (!isNaN(tarih)) {
          hepsi(".surum-tarih").forEach(function (el) {
            el.textContent = tarih.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
          });
        }
        var zip = (rel.assets || []).filter(function (a) { return /\.zip$/i.test(a.name); })[0];
        if (!zip) return;
        hepsi(".indir-link").forEach(function (a) { a.href = zip.browser_download_url; });
        hepsi(".indir-boyut").forEach(function (el) { el.textContent = Math.round(zip.size / 1048576) + " MB"; });
      })
      .catch(function () { /* HTML'deki bağlantı zaten çalışıyor */ });
  }

  function mobilMenu() {
    var dugme = document.querySelector(".menu-dugme");
    var menu = document.querySelector(".ust-menu");
    if (!dugme || !menu) return;
    function ayarla(acik) {
      menu.classList.toggle("acik", acik);
      dugme.setAttribute("aria-expanded", String(acik));
      dugme.setAttribute("aria-label", acik ? "Menüyü kapat" : "Menüyü aç");
    }
    dugme.addEventListener("click", function () { ayarla(!menu.classList.contains("acik")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) ayarla(false); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".ust-bar")) ayarla(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("acik")) { ayarla(false); dugme.focus(); }
    });
  }

  // Sekmeler: fare, dokunma ve ok tuşlarıyla
  function sekmeler() {
    hepsi("[role=tablist]").forEach(function (liste) {
      var sekme = hepsi("[role=tab]", liste);
      function sec(i, odakla) {
        sekme.forEach(function (s, j) {
          s.setAttribute("aria-selected", String(i === j));
          s.tabIndex = i === j ? 0 : -1;
          document.getElementById(s.getAttribute("aria-controls")).hidden = i !== j;
        });
        if (odakla) sekme[i].focus();
      }
      sekme.forEach(function (s, i) {
        s.addEventListener("click", function () { sec(i); });
        s.addEventListener("keydown", function (e) {
          var n = sekme.length, h = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
          if (h === undefined) return;
          e.preventDefault();
          sec((h + n) % n, true);
        });
      });
      sec(0);
    });
    // Kapalı sekmelerin görselleri sayfa açıldıktan sonra yüklenir; sekme değişince beklenmez
    window.addEventListener("load", function () {
      hepsi("[role=tabpanel] img").forEach(function (i) { i.loading = "eager"; });
    });
  }

  // Dar ekranda tuş görselleri sağdaki alandan, ait olduğu tuşun altına taşınır
  function tusGorselleri() {
    var sahne = document.querySelector(".tus-sahne");
    if (!sahne || !window.matchMedia) return;
    var dar = window.matchMedia("(max-width: 720px)");
    var cift = hepsi(".tus").map(function (t) { return [t, document.getElementById(t.getAttribute("aria-controls"))]; });
    function yerlestir() {
      cift.forEach(function (c) { if (dar.matches) c[0].after(c[1]); else sahne.appendChild(c[1]); });
    }
    yerlestir();
    dar.addEventListener("change", yerlestir);
  }

  // Görsele tıklayınca büyüt; büyük görsele tıklayınca gerçek boyut
  function buyut() {
    var dugmeler = hepsi("[data-buyut]");
    if (!dugmeler.length || !window.HTMLDialogElement) return;
    var ok = '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    var kutu = document.createElement("dialog");
    kutu.className = "lightbox";
    kutu.setAttribute("aria-label", "Büyütülmüş ekran görüntüsü");
    kutu.innerHTML =
      '<button type="button" class="lb-kapat" aria-label="Kapat"><svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<button type="button" class="lb-sol" aria-label="Önceki görsel">' + ok + "</button>" +
      '<div class="lightbox-alan"><img alt=""></div>' +
      '<button type="button" class="lb-sag" aria-label="Sonraki görsel">' + ok + "</button><p></p>";
    document.body.appendChild(kutu);
    var img = kutu.querySelector("img"), yazi = kutu.querySelector("p"), sira = 0;

    function goster(i) {
      sira = (i + dugmeler.length) % dugmeler.length;
      var kaynak = dugmeler[sira].querySelector("img");
      kutu.classList.remove("yakin");
      img.src = dugmeler[sira].getAttribute("data-buyut") || kaynak.src;
      img.alt = yazi.textContent = kaynak.alt;
    }
    dugmeler.forEach(function (d, i) {
      d.addEventListener("click", function () { goster(i); kutu.showModal(); document.body.style.overflow = "hidden"; });
    });
    kutu.addEventListener("close", function () { document.body.style.overflow = ""; });
    kutu.querySelector(".lb-kapat").addEventListener("click", function () { kutu.close(); });
    kutu.querySelector(".lb-sol").addEventListener("click", function () { goster(sira - 1); });
    kutu.querySelector(".lb-sag").addEventListener("click", function () { goster(sira + 1); });
    img.addEventListener("click", function () { kutu.classList.toggle("yakin"); });
    kutu.addEventListener("click", function (e) {
      if (e.target === kutu || e.target.classList.contains("lightbox-alan")) kutu.close();
    });
    kutu.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") goster(sira - 1);
      if (e.key === "ArrowRight") goster(sira + 1);
    });
  }

  function kilavuz() {
    var icindekiler = document.querySelector(".kilavuz-icindekiler");
    if (!icindekiler) return;
    var dar = window.matchMedia("(max-width: 1060px)");
    if (dar.matches) icindekiler.removeAttribute("open");
    icindekiler.querySelector("summary").addEventListener("click", function (e) { if (!dar.matches) e.preventDefault(); });
    dar.addEventListener("change", function () { icindekiler.open = !dar.matches; });

    var bolumler = hepsi(".kilavuz-icerik > section");
    var linkler = hepsi("a[href^='#']", icindekiler);
    function linkBul(id) { return linkler.filter(function (a) { return a.getAttribute("href") === "#" + id; })[0]; }
    linkler.forEach(function (a) {
      a.addEventListener("click", function () { if (dar.matches) icindekiler.removeAttribute("open"); });
    });

    if ("IntersectionObserver" in window) {
      var gozcu = new IntersectionObserver(function (girdiler) {
        girdiler.forEach(function (g) {
          if (!g.isIntersecting) return;
          linkler.forEach(function (a) { a.classList.toggle("aktif", a === linkBul(g.target.id)); });
        });
      }, { rootMargin: "-90px 0px -65% 0px" });
      bolumler.forEach(function (b) { gozcu.observe(b); });
    }

    // Kılavuzda arama: aranan sözcüklerin hepsinin geçtiği bölümler kalır
    var ara = document.getElementById("kilavuz-ara"), sonuc = document.getElementById("ara-sonuc");
    var sade = function (s) {
      return s.toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, function (h) { return "cgiosuaiu"["çğıöşüâîû".indexOf(h)]; });
    };
    var metinler = bolumler.map(function (b) { return sade(b.textContent); });
    function suz() {
      var kelime = sade(ara.value).split(/\s+/).filter(Boolean), adet = 0;
      bolumler.forEach(function (b, i) {
        var uygun = kelime.every(function (k) { return metinler[i].indexOf(k) >= 0; });
        b.hidden = !uygun;
        linkBul(b.id).parentNode.hidden = !uygun;
        if (uygun) adet++;
      });
      sonuc.textContent = !kelime.length ? "" : adet ? adet + " bölümde bulundu" : "Bulunamadı. WhatsApp'tan sorabilirsiniz.";
    }
    ara.closest(".kilavuz-ara").hidden = false;
    ara.addEventListener("input", suz);
    // Aramayla gizlenmiş bir bölüme bağlantı verilirse önce aramayı temizle
    document.addEventListener("click", function (e) {
      var a = e.target.closest(".kilavuz-icerik a[href^='#']");
      if (a && ara.value) { ara.value = ""; suz(); }
    });

    var yazdir = document.querySelector(".yazdir");
    yazdir.hidden = false;
    yazdir.addEventListener("click", function () {
      document.body.classList.add("tablo-yazdir");
      window.print();
      document.body.classList.remove("tablo-yazdir");
    });
  }

  hepsi(".yil").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  surumBilgisi();
  mobilMenu();
  tusGorselleri();
  sekmeler();
  buyut();
  kilavuz();
})();
