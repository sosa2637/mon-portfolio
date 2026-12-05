// Footer : année dynamique
const yearSpan = document.getElementById("year");
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

// Navigation mobile accessible
(() => {
  const button = document.querySelector(".hamburger");
  const nav = document.querySelector(".nav");
  const overlay = document.querySelector(".nav-overlay");
  if (!button || !nav) return;

  const closeMenu = () => {
    button.classList.remove("active");
    nav.classList.remove("active");
    overlay?.classList.remove("active");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Ouvrir le menu");
    document.body.classList.remove("menu-open");
  };

  const openMenu = () => {
    button.classList.add("active");
    nav.classList.add("active");
    overlay?.classList.add("active");
    button.setAttribute("aria-expanded", "true");
    button.setAttribute("aria-label", "Fermer le menu");
    document.body.classList.add("menu-open");
  };

  button.addEventListener("click", () =>
    button.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu()
  );
  overlay?.addEventListener("click", closeMenu);
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) closeMenu();
  });
})();

// Galerie : lightbox avec navigation clavier et contrôle des liens
(() => {
  const lightbox = document.getElementById("lightbox");
  const image = document.querySelector(".lightbox-img");
  const close = document.querySelector(".lightbox-close");
  const previous = document.querySelector(".lightbox-prev");
  const next = document.querySelector(".lightbox-next");
  if (!lightbox || !image || !close || !previous || !next) return;

  let images = [];
  let index = 0;
  const show = () => {
    image.src = images[index];
    image.alt = `Capture ${index + 1} sur ${images.length}`;
  };
  const open = () => {
    if (!images.length) return;
    show();
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    close.focus();
  };
  const dismiss = () => {
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    image.removeAttribute("src");
  };

  document.querySelectorAll(".lightbox-link").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      const group = link.dataset.gallery;
      images = Array.from(document.querySelectorAll(`[data-gallery="${group}"]`))
        .map(item => item.getAttribute("href")).filter(Boolean);
      index = Math.max(0, images.indexOf(link.getAttribute("href")));
      open();
    });
  });
  close.addEventListener("click", dismiss);
  lightbox.addEventListener("click", event => { if (event.target === lightbox) dismiss(); });
  previous.addEventListener("click", () => { index = (index - 1 + images.length) % images.length; show(); });
  next.addEventListener("click", () => { index = (index + 1) % images.length; show(); });
  document.addEventListener("keydown", event => {
    if (!lightbox.classList.contains("active")) return;
    if (event.key === "Escape") dismiss();
    if (event.key === "ArrowLeft") previous.click();
    if (event.key === "ArrowRight") next.click();
  });
})();

// Export CV : ouvre la boîte d'impression du navigateur (option "Enregistrer en PDF").
document.querySelector("[data-print-cv]")?.addEventListener("click", () => window.print());


// Formulaire de contact : prépare un courriel dans l'application de messagerie de l'utilisateur.
(() => {
 const form=document.getElementById("contact-form");
 if(!form) return;
 const note=document.getElementById("contact-form-note");
 form.addEventListener("submit",event=>{
  event.preventDefault();
  if(!form.reportValidity()) return;
  const data=new FormData(form);
  const name=String(data.get("name")||"").trim();
  const email=String(data.get("email")||"").trim();
  const subject=String(data.get("subject")||"").trim();
  const message=String(data.get("message")||"").trim();
  const body=["Bonjour,","",message,"","—","Nom : "+name,"E-mail : "+email].join("\\n");
  const url="mailto:contact@leslieewane.ca?subject="+encodeURIComponent("[Portfolio] "+subject)+"&body="+encodeURIComponent(body);
  if(note) note.textContent="Votre application de messagerie va s'ouvrir avec le message prérempli. Pensez à vérifier puis à envoyer le courriel.";
  window.location.href=url;
 });
})();
