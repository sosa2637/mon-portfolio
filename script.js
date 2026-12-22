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


// Contact form: submit directly through the Vercel API.
(() => {
 const form=document.getElementById("contact-form");
 if(!form) return;
 const note=document.getElementById("contact-form-note");
 const button=form.querySelector('button[type="submit"]');
 const en=document.documentElement.lang==="en";
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  if(!form.reportValidity()) return;
  const data=new FormData(form);
  const payload={name:String(data.get("name")||"").trim(),email:String(data.get("email")||"").trim(),subject:String(data.get("subject")||"").trim(),message:String(data.get("message")||"").trim(),website:String(data.get("website")||"").trim()};
  if(button){button.disabled=true;button.textContent=en?"Sending…":"Envoi en cours…";}
  if(note) note.textContent=en?"Sending your message…":"Envoi de votre message…";
  try{
   const controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),20000);
   let response;
   let result={};
   try{
    response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),signal:controller.signal});
    result=await response.json().catch(()=>({}));
   }finally{
    clearTimeout(timeout);
   }
   if(!response.ok || result.ok!==true){
    const fallback=en
      ? (response.status===503?"The contact form is not configured yet. Please email contact@leslieewane.ca."
        :response.status===400?"Please check the form fields and try again."
        :response.status===502?"Message delivery failed. Please try again later or email contact@leslieewane.ca."
        :"Your message could not be confirmed. Please try again or email contact@leslieewane.ca.")
      :(result.message||"L'envoi n'a pas pu être confirmé. Réessayez ou écrivez directement à contact@leslieewane.ca.");
    throw new Error(fallback);
   }
   form.reset();
   if(note) note.textContent=en?"Your message has been sent. Thank you!":(result.message||"Votre message a bien été envoyé. Merci !");
   if(note) note.classList.add("form-success");
  }catch(error){
   if(note) note.textContent=error.name==="AbortError"
    ?(en?"The request timed out. Please try again or email contact@leslieewane.ca.":"Le délai d'envoi est dépassé. Votre message est conservé : réessayez ou écrivez directement à contact@leslieewane.ca.")
    :(error.message||(en?"Unable to send your message. Please email contact@leslieewane.ca.":"Impossible d'envoyer le message. Vous pouvez écrire à contact@leslieewane.ca."));
   if(note) note.classList.remove("form-success");
  }finally{
   if(button){button.disabled=false;button.innerHTML=en?'Send my message <span aria-hidden="true">↗</span>':'Envoyer mon message <span aria-hidden="true">↗</span>';}
  }
 });
})();

// Language switcher: keeps the visitor on the equivalent page.
(() => {
  const nav = document.querySelector(".nav");
  if (!nav || nav.querySelector(".language-switch")) return;
  const english = location.pathname === "/en" || location.pathname.startsWith("/en/");
  const path = location.pathname.startsWith("/en/") ? location.pathname.slice(3) : location.pathname;
  const target = english ? (path === "/" ? "/index.html" : path) : "/en" + (path === "/" ? "/index.html" : path);
  const item = document.createElement("a");
  item.className = "language-switch";
  item.href = target;
  item.setAttribute("aria-label", english ? "View website in French" : "View website in English");
  item.innerHTML = english
    ? '<span>EN</span><span class="language-divider">/</span><span>FR</span>'
    : '<span class="language-active">FR</span><span class="language-divider">/</span><span>EN</span>';
  nav.appendChild(item);
})();
