(() => {
  // Run after DOM is ready
  document.addEventListener("DOMContentLoaded", () => {
    // ---------- Helpers ----------
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);
    const toggleClass = (el, cls, force) => el && el.classList.toggle(cls, force);
    const addClass = (el, cls) => el && el.classList.add(cls);
    const removeClass = (el, cls) => el && el.classList.remove(cls);

    // ---------- 0) EmailJS init ----------
    if (window.emailjs && typeof emailjs.init === "function") {
      try {
        emailjs.init("SxC7rybnGlfYr-c5D");
      } catch {}
    }

    // ---------- 1) Welcome overlay ----------
    on($(".welcome-overlay"), "click", function () {
      this.classList.add("hidden");
    });

    // ---------- 2) Mobile menu toggle ----------
    const menuToggle = $("#mobile-menu");
    const navMenu = $(".nav-menu");

    on(menuToggle, "click", () => {
      toggleClass(menuToggle, "active");
      toggleClass(navMenu, "active");
    });

    $$(".nav-link").forEach((link) => {
      on(link, "click", () => {
        removeClass(menuToggle, "active");
        removeClass(navMenu, "active");
      });
    });

    // ---------- 3) Nav scrolled state ----------
    const nav = $("nav");
    let ticking = false;
    const handleScroll = () => {
      const scrolled = window.scrollY > 50;
      toggleClass(nav, "scrolled", scrolled);
      ticking = false;
    };
    on(window, "scroll", () => {
      if (!ticking) {
        window.requestAnimationFrame(handleScroll);
        ticking = true;
      }
    });
    handleScroll();

    // ---------- 4) Smooth in-page scrolling ----------
    $$("nav a[href^='#']").forEach((anchor) => {
      on(anchor, "click", (e) => {
        const target = $(anchor.getAttribute("href"));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    // ---------- 5) Typewriter effect ----------
    const typewriterElement = $("#typewriter");
    const cursor = $(".cursor");
    const phrases = ["Frontend Development", "Backend Development", "Web Development"];

    if (typewriterElement) {
      let phraseIndex = 0;
      let charIndex = 0;
      let isDeleting = false;
      let timerId;

      const speeds = {
        type: 100,
        delete: 50,
        pauseFull: 1200,
        pauseEmpty: 400,
        initialDelay: 1000,
      };

      const step = () => {
        const current = phrases[phraseIndex];
        const nextCharCount = charIndex + (isDeleting ? -1 : 1);
        typewriterElement.textContent = current.substring(0, nextCharCount);
        charIndex = nextCharCount;

        if (!isDeleting && charIndex === current.length) {
          if (cursor) cursor.style.opacity = "0";
          timerId = setTimeout(() => {
            isDeleting = true;
            tick();
          }, speeds.pauseFull);
          return;
        }

        if (isDeleting && charIndex === 0) {
          if (cursor) cursor.style.opacity = "1";
          phraseIndex = (phraseIndex + 1) % phrases.length;
          isDeleting = false;
          timerId = setTimeout(tick, speeds.pauseEmpty);
          return;
        }

        timerId = setTimeout(tick, isDeleting ? speeds.delete : speeds.type);
      };

      const tick = () => step();
      setTimeout(tick, speeds.initialDelay);
      window.addEventListener("beforeunload", () => clearTimeout(timerId));
    }

    // ---------- 6) Testimonials slider ----------
    let slideIndex = 1;
    const slides = $$(".testimonial-slide");
    const dots = $$(".dot");

    function showSlides(n) {
      if (!slides.length) return;
      if (n > slides.length) slideIndex = 1;
      if (n < 1) slideIndex = slides.length;

      slides.forEach((s) => removeClass(s, "active"));
      dots.forEach((d) => removeClass(d, "active"));

      const activeSlide = slides[slideIndex - 1];
      const activeDot = dots[slideIndex - 1];

      addClass(activeSlide, "active");
      if (activeDot) addClass(activeDot, "active");
    }

    function plusSlides(n) {
      slideIndex += n;
      showSlides(slideIndex);
    }

    function currentSlide(n) {
      slideIndex = n;
      showSlides(slideIndex);
    }

    showSlides(slideIndex);

    let sliderTimer = setInterval(() => plusSlides(1), 5000);

    const sliderContainer = $(".testimonial-slider") || $(".testimonials") || document;
    on(sliderContainer, "mouseenter", () => clearInterval(sliderTimer));
    on(sliderContainer, "mouseleave", () => {
      clearInterval(sliderTimer);
      sliderTimer = setInterval(() => plusSlides(1), 5000);
    });

    window.plusSlides = plusSlides;
    window.currentSlide = currentSlide;

    // ---------- 7) EmailJS send ----------
    window.sendMail = async function sendMail() {
      const nameEl = $("#name");
      const emailEl = $("#email");
      const messageEl = $("#message");
      const btn = $("#sendButton") || $("button[type='submit']");
      const responseBox = $("#response-message");

      const name = nameEl?.value?.trim() || "";
      const email = emailEl?.value?.trim() || "";
      const message = messageEl?.value?.trim() || "";

      if (!name || !email || !message) {
        alert("Please fill out name, email, and message.");
        return;
      }
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        alert("Please enter a valid email address.");
        return;
      }

      if (!window.emailjs || typeof emailjs.send !== "function") {
        alert("Email service not available. Please try again later.");
        return;
      }

      const parms = { name, email, message };

      try {
        btn && (btn.disabled = true);
        responseBox && (responseBox.textContent = "Sending...");
        await emailjs.send("service_i5o2cko", "template_owca9wp", parms);
        alert("Message sent successfully!");
        responseBox && (responseBox.textContent = "Thank you! Your message has been sent.");
        if (nameEl) nameEl.value = "";
        if (emailEl) emailEl.value = "";
        if (messageEl) messageEl.value = "";
      } catch (err) {
        console.error(err);
        alert("Failed to send message. Please try again.");
        responseBox && (responseBox.textContent = "Failed to send. Please try again.");
      } finally {
        btn && (btn.disabled = false);
      }
    };

    // ---------- 8) Scroll-triggered animations with delay ----------
    const animatedSections = $$("section, .animate-on-scroll");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.classList.add("visible");
            }, idx * 2000); // delay by order
          }
        });
      },
      { threshold: 0.2 }
    );
    animatedSections.forEach((sec) => {
      sec.classList.add("hidden-section");
      observer.observe(sec);
    });

    // ---------- 9) Back-to-top button ----------
    const backToTopBtn = document.createElement("button");
    backToTopBtn.id = "backToTop";
    backToTopBtn.textContent = "^";
    document.body.appendChild(backToTopBtn);

    backToTopBtn.style.display = "none"; // initially hidden

    on(window, "scroll", () => {
      if (window.scrollY > 400) {
        backToTopBtn.style.display = "block";
      } else {
        backToTopBtn.style.display = "none";
      }
    });

    on(backToTopBtn, "click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
})();
// Hide welcome overlay after handwriting finishes
const overlay = document.querySelector(".welcome-overlay");

if (overlay) {
  setTimeout(() => {
    overlay.classList.add("hidden");
  }, 4000); // after handwriting completes
}
