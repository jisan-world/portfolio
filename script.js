/* =========================================
   Md. Jishan Ahmmed — Portfolio Scripts
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById("preloader");
  window.addEventListener("load", () => {
    setTimeout(() => preloader.classList.add("hide"), 400);
  });
  // Fallback in case load already fired
  setTimeout(() => preloader.classList.add("hide"), 2500);

  /* ---------- Theme toggle (saved in localStorage) ---------- */
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = themeToggle.querySelector("i");

  const setTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    themeIcon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    try { localStorage.setItem("theme", theme); } catch (e) {}
  };

  let savedTheme = null;
  try { savedTheme = localStorage.getItem("theme"); } catch (e) {}
  setTheme(savedTheme || "dark");

  themeToggle.addEventListener("click", () => {
    setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  /* ---------- Mobile menu ---------- */
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  const closeMenu = () => {
    menuToggle.classList.remove("open");
    navLinks.classList.remove("open");
    document.body.classList.remove("no-scroll");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.classList.toggle("open", isOpen);
    document.body.classList.toggle("no-scroll", isOpen);
  });

  document.querySelectorAll(".nav-link").forEach((link) => link.addEventListener("click", closeMenu));

  /* ---------- Typing effect ---------- */
  const typedEl = document.getElementById("typed");
  const words = ["Operations & Administration", "Team Coordination", "Data Management", "Customer Service"];
  let wordIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const type = () => {
    const current = words[wordIndex];
    typedEl.textContent = current.substring(0, charIndex);

    if (!deleting && charIndex < current.length) {
      charIndex++;
      setTimeout(type, 90);
    } else if (deleting && charIndex > 0) {
      charIndex--;
      setTimeout(type, 45);
    } else {
      deleting = !deleting;
      if (!deleting) wordIndex = (wordIndex + 1) % words.length;
      setTimeout(type, deleting ? 1600 : 300);
    }
  };
  type();

  /* ---------- Scroll: header, progress bar, back-to-top, active link ---------- */
  const header = document.getElementById("header");
  const progress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".nav-link");

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    header.classList.toggle("scrolled", y > 40);
    backToTop.classList.toggle("show", y > 500);
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";

    let currentId = "home";
    sections.forEach((sec) => {
      if (y >= sec.offsetTop - 160) currentId = sec.id;
    });
    // "volunteer" has no nav item — keep "experience" highlighted there
    if (currentId === "volunteer") currentId = "experience";
    // "references" has no nav item — keep "skills" highlighted there
    if (currentId === "references") currentId = "skills";
    links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + currentId));
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Cursor glow ---------- */
  const glow = document.getElementById("cursorGlow");
  window.addEventListener("mousemove", (e) => {
    glow.style.left = e.clientX + "px";
    glow.style.top = e.clientY + "px";
  });

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.classList.add("visible");
          revealObserver.unobserve(el);
          // Drop the reveal classes afterwards so hover effects can work
          setTimeout(() => {
            el.classList.remove("reveal", "visible");
            el.style.transitionDelay = "";
          }, 1200);
        }
      });
    },
    { threshold: 0.08 }
  );

  document.querySelectorAll(".reveal").forEach((el, i) => {
    // Small stagger for elements that sit next to each other
    el.style.transitionDelay = (i % 4) * 0.07 + "s";
    revealObserver.observe(el);
  });

  /* ---------- Animated counters ---------- */
  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.target);
    const duration = 1600;
    const start = performance.now();

    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  document.querySelectorAll(".counter").forEach((c) => counterObserver.observe(c));

  /* ---------- Smooth blob around the profile photo ---------- */
  // Two gentle waves on a circle: the outline stays curved everywhere, with no corners
  const frame = document.querySelector(".image-frame");
  const photo = frame.querySelector("img");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const drawBlob = (time) => {
    const t = time / 1000;
    const points = [];
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      const r = 47 + 1.8 * Math.sin(2 * a + t * 0.9) + 1.1 * Math.sin(3 * a - t * 0.7);
      points.push(`${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`);
    }
    const shape = `polygon(${points.join(",")})`;
    frame.style.clipPath = shape;
    photo.style.clipPath = shape;
    if (!reduceMotion) requestAnimationFrame(drawBlob);
  };
  frame.classList.add("shaped");
  drawBlob(0);

  /* ---------- One-by-one entrance for skills and form fields ---------- */
  const staggerObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("play");
          staggerObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll(".stagger").forEach((el) => staggerObserver.observe(el));

  /* ---------- Contact form (saves to Google Sheet through Apps Script) ---------- */
  // Paste your Apps Script Web App URL (ends with /exec) between the quotes
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwMUTPuF0WCZ93Na37jybFZ2CXGVI8RRv3UwVhjh-WMgZ-woeTyGh0d7A8Jq-KCnaF8kw/exec";

  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  const sendBtn = document.getElementById("sendBtn");
  const sendText = sendBtn.querySelector("span");

  const showStatus = (text, isError = false) => {
    status.textContent = text;
    status.classList.toggle("error", isError);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = new URLSearchParams();
    new FormData(form).forEach((value, key) => data.append(key, value.trim()));

    if (!data.get("name") || !data.get("subject") || !data.get("message")) {
      return showStatus("Please fill in your name, subject and message.", true);
    }
    const phone = data.get("phone");
    const digits = phone.replace(/\D/g, "").length;
    if (!/^\+?[0-9\s-]+$/.test(phone) || digits < 7 || digits > 15) {
      return showStatus("Please enter a valid phone number (English digits).", true);
    }
    if (!SCRIPT_URL) {
      return showStatus("The form is not connected yet. Please call or email me instead.", true);
    }

    sendBtn.disabled = true;
    sendText.textContent = "Sending...";
    showStatus("");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(SCRIPT_URL, { method: "POST", body: data, signal: controller.signal });
      const result = await response.json();
      if (result.result !== "success") throw new Error(result.message);
      showStatus("Thank you! Your message has been sent.");
      form.reset();
    } catch (error) {
      showStatus("Sorry, I couldn't confirm that your message was sent. Please call or email me.", true);
    } finally {
      clearTimeout(timer);
      sendBtn.disabled = false;
      sendText.textContent = "Send Message";
    }
  });

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
});
