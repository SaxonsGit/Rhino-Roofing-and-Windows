// ==================================================
// ESTIMATE MODAL CONTROLLER (GLOBAL SCOPE)
// ==================================================
function initEstimateModal(modalId) {
  const modalEl = document.getElementById(modalId);
  if (!modalEl) return;

  const steps = modalEl.querySelectorAll(".estimate-step");
  const options = modalEl.querySelectorAll(".estimate-option");
  const stepLabel = modalEl.querySelector(".estimate-step-label");
  const inspectionForm = document.getElementById("inspection-form");

  if (!steps.length) return;

  const stepOrder = [...new Set([...steps].map(s => parseInt(s.dataset.step, 10)))];

  function setHidden(name, value) {
    if (!inspectionForm) return;
    const input = inspectionForm.querySelector(`[name="${name}"]`);
    if (input) input.value = value;
  }

  function showStep(step) {
    steps.forEach(s => {
      s.classList.toggle(
        "d-none",
        parseInt(s.dataset.step, 10) !== step
      );
    });

    if (stepLabel) {
      stepLabel.textContent =
        `Question ${stepOrder.indexOf(step) + 1} of ${stepOrder.length}`;
    }
  }

  options.forEach(btn => {
    btn.addEventListener("click", () => {
      const step = parseInt(btn.dataset.step, 10);
      const idx = stepOrder.indexOf(step);
      const value = btn.dataset.value;

      // ================= STORE ANSWERS =================

      // GENERAL
      if (modalId === "estimateModal") {
        if (step === 1) MHREstimateData.type = value;
        if (step === 2) MHREstimateData.concern = value;
        if (step === 3) MHREstimateData.homeSize = value;
        if (step === 4) MHREstimateData.urgency = value;
      }

      // ROOFING
      if (modalId === "roofingestimateModal") {
        MHREstimateData.type = "Roofing";
        if (step === 1) MHREstimateData.roofType = value;
        if (step === 2) MHREstimateData.roofAge = value;
        if (step === 3) MHREstimateData.homeSize = value;
        if (step === 4) MHREstimateData.urgency = value;
      }


      // WINDOWS
      if (modalId === "windowestimateModal") {
        MHREstimateData.type = "Windows";
        if (step === 1) MHREstimateData.windowCount = value;
        if (step === 2) MHREstimateData.windowAge = value;
        if (step === 3) MHREstimateData.homeSize = value;
        if (step === 4) MHREstimateData.urgency = value;
      }

      // SIDING
      if (modalId === "sidingestimateModal") {
        MHREstimateData.type ="Siding";
        if (step === 1) MHREstimateData.sidingType = value;
        if (step === 2) MHREstimateData.sidingAge = value;
        if (step === 3) MHREstimateData.homeSize = value;
        if (step === 4) MHREstimateData.urgency = value;
      }

    


      // ================= UI STATE =================
      const parent = btn.closest(".estimate-step");
      parent
        .querySelectorAll(".estimate-option")
        .forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      // ================= STEP FLOW =================
      if (idx < stepOrder.length - 1) {
        showStep(stepOrder[idx + 1]);
      } else {

        syncEstimateToHiddenFields();


        const modalInstance = bootstrap.Modal.getInstance(modalEl);
        modalInstance?.hide();

        modalEl.addEventListener(
          "hidden.bs.modal",
          () => {

        const target = document.getElementById("inspection-form");

        const yOffset = -240; // adjust this value (navbar height + spacing)
        const y = target.getBoundingClientRect().top + window.pageYOffset + yOffset;

        window.scrollTo({
        top: y,
        behavior: "smooth"
      });


            const toastEl = document.getElementById("estimateToast");
            if (toastEl) {
              bootstrap.Toast.getOrCreateInstance(toastEl).show();
            }
          },
          { once: true }
        );
      }
    });
  });

  modalEl.addEventListener("show.bs.modal", () => {
    showStep(stepOrder[0]);
  });

  modalEl.addEventListener("hidden.bs.modal", () => {
    showStep(stepOrder[0]);
    options.forEach(o => o.classList.remove("active"));
  });
}

// ==================================================
// MAIN SITE JS
// ==================================================
document.addEventListener("DOMContentLoaded", function () {

  // ================= INIT ESTIMATE MODALS =================
  initEstimateModal("estimateModal");
  initEstimateModal("roofingestimateModal");
  initEstimateModal("windowestimateModal");
  initEstimateModal("sidingestimateModal");

  // ================= FOOTER YEAR =================
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // ================= SPOUSE FIELD TOGGLE =================
  const spouseRadios = document.querySelectorAll("input[name='spouse']");
  const spouseGroup = document.getElementById("spouseNameGroup");

  function updateSpouseField() {
    const checked = document.querySelector("input[name='spouse']:checked");
    if (!checked || !spouseGroup) return;

    spouseGroup.classList.toggle("d-none", checked.value !== "Yes");

    if (checked.value !== "Yes") {
      const input = spouseGroup.querySelector("input");
      if (input) input.value = "";
    }
  }

  spouseRadios.forEach(r => r.addEventListener("change", updateSpouseField));
  updateSpouseField();

  // ================= FREE INSPECTION FORM =================
  const inspectionForm = document.getElementById("inspection-form");
  const formToastEl = document.getElementById("formToast");

  if (inspectionForm) {
    inspectionForm.addEventListener("submit", async e => {
      e.preventDefault();

      syncEstimateToHiddenFields();


      try {
        const res = await fetch(inspectionForm.action, {
          method: "POST",
          body: new FormData(inspectionForm),
          headers: { Accept: "application/json" }
        });


        if (res.ok) {
          inspectionForm.reset();
          updateSpouseField();

          if (formToastEl) {
            bootstrap.Toast.getOrCreateInstance(formToastEl).show();
          }
        } else {
          alert("Submission failed. Please try again.");
        }
      } catch (err) {
        console.error(err);
        alert("Network error. Please try again.");
      }
    });
  }

  // ================= WRITE REVIEW =================
  const writeReviewBtn = document.getElementById("writeReviewBtn");
  const reviewFormContainer = document.getElementById("reviewForm");
  const submitReviewBtn = document.getElementById("submitReviewBtn");
  const reviewText = document.getElementById("reviewText");
  const reviewToastEl = document.getElementById("reviewToast");

  if (writeReviewBtn && reviewFormContainer) {
    writeReviewBtn.addEventListener("click", () => {
      reviewFormContainer.classList.toggle("d-none");
    });
  }

  if (submitReviewBtn && reviewText) {
    submitReviewBtn.addEventListener("click", () => {
      if (!reviewText.value.trim()) {
        alert("Please write something before submitting.");
        return;
      }

      reviewText.value = "";

      if (reviewToastEl) {
        bootstrap.Toast.getOrCreateInstance(reviewToastEl).show();
      }

      reviewFormContainer?.classList.add("d-none");
    });
  }
});

// ==================================================
// RHINO SERVICE MAP (GOOGLE MAPS CALLBACK)
// ==================================================
function initRhinoMap() {
  const mapEl = document.getElementById("rhinoMap");
  if (!mapEl) return;

  const map = new google.maps.Map(mapEl, {
    center: { lat: 41.203, lng: -85.001 },
    zoom: 7,
    mapId: "RhinoMapStyle"
  });

  const jobLocations = [
    { lat: 40.98, lng: -85.15, title: "Fort Wayne, IN – Roof Replacement" },
    { lat: 41.64, lng: -84.532, title: "Bryan, OH – Metal Roof Install" },
    { lat: 42.281, lng: -83.748, title: "Ann Arbor, MI – Siding & Windows" },
    { lat: 40.742, lng: -84.105, title: "Lima, OH – Roof Tear-Off" }
  ];

  jobLocations.forEach(job => {
    new google.maps.Marker({
      position: job,
      map,
      title: job.title,
      icon: "https://maps.google.com/mapfiles/ms/icons/red-dot.png"
    });
  });
}


/* ===============================
   SERVICE HERO AUTO SLIDER
   =============================== */

document.addEventListener("DOMContentLoaded", function () {

  const sliders = document.querySelectorAll(".service-hero-slider");

  sliders.forEach(slider => {
    const slides = slider.querySelectorAll(".service-hero-slide");
    let index = 0;

    function nextSlide() {
      index++;
      if (index >= slides.length) {
        index = 0;
      }
      slider.style.transform = `translateX(-${index * 100}%)`;
    }

    setInterval(nextSlide, 4500);
  });

});


// ===============================
// RHINO ESTIMATE DATA SYNC
// ===============================
window.MHREstimateData = {
  creditScore: null,
  estimateType: null,
  roofType: null,
  roofAge: null,
  windowCount: null,
  windowAge: null,
  sidingType: null,
  sidingAge: null,
  homeSize: null,
  concern: null,
  urgency: null
};

function syncEstimateToHiddenFields() {
  const form = document.getElementById("inspection-form");
  if (!form) return;

  const map = {
    creditScore: "creditScore",
    estimateType: "estimateType",
    roofType: "roofType",
    roofAge: "roofAge",
    windowCount: "windowCount",
    windowAge: "windowAge",
    sidingType: "sidingType",
    sidingAge: "sidingAge",
    homeSize: "homeSize",
    biggestConcern: "concern",
    projectUrgency: "urgency"
  };

  Object.entries(map).forEach(([fieldName, dataKey]) => {
    const input = form.querySelector(`[name="${fieldName}"]`);
    if (input) {
      input.value = MHREstimateData[dataKey] || "";
    }
  });
}



// ===============================
// RHINO CRM – LEAD CAPTURE (PHASE 3)
// ===============================
(function () {
  const form = document.getElementById("inspection-form");
  if (!form) return;

  form.addEventListener("submit", () => {
    const formData = new FormData(form);

    const lead = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),

      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      phone: formData.get("phone"),
      email: formData.get("email"),

      address: {
        street: formData.get("streetAddress"),
        city: formData.get("city"),
        state: formData.get("state"),
        zip: formData.get("zip")
      },

      homeowner: formData.get("homeowner"),
      spouse: formData.get("spouse"),
      spouseName: formData.get("spouseName") || "",

      estimate: {
        type: formData.get("estimateType"),
        roofType: formData.get("roofType"),
        roofAge: formData.get("roofAge"),
        windowCount: formData.get("windowCount"),
        windowAge: formData.get("windowAge"),
        sidingType: formData.get("sidingType"),
        sidingAge: formData.get("sidingAge"),
        homeSize: formData.get("homeSize"),
        concern: formData.get("biggestConcern"),
        urgency: formData.get("projectUrgency")
      }
    };

    const existing = JSON.parse(localStorage.getItem("mhrLeads")) || [];
    existing.unshift(lead); // newest first
    localStorage.setItem("mhrLeads", JSON.stringify(existing));
  });
})();



/* ===============================
   MEGA MENU FUNCTIONALITY
   =============================== */

const categories = document.querySelectorAll(".category");
const panels = document.querySelectorAll(".mega-content");

categories.forEach(cat => {

cat.addEventListener("mouseenter", () => {

categories.forEach(c => c.classList.remove("active"));
panels.forEach(p => p.classList.remove("active"));

cat.classList.add("active");

const target = document.getElementById(cat.dataset.target);

if(target){
target.classList.add("active");
}

});

});


/* CATEGORY → COLUMN 2 */

document.querySelectorAll(".category").forEach(item=>{

item.addEventListener("mouseenter",()=>{

document.querySelectorAll(".category").forEach(i=>i.classList.remove("active"));
item.classList.add("active");

const target = item.dataset.target;

document.querySelectorAll(".column-2 .content").forEach(c=>c.classList.remove("active"));
document.getElementById(target).classList.add("active");

});

});


/* SUBCATEGORY → COLUMN 3 */

document.querySelectorAll(".subcategory").forEach(item=>{

item.addEventListener("mouseenter",()=>{

const target = item.dataset.target;

document.querySelectorAll(".column-3 .content").forEach(c=>c.classList.remove("active"));
document.getElementById(target).classList.add("active");

});

});


/* SERVICE → COLUMN 4 */

document.querySelectorAll(".service").forEach(item=>{

item.addEventListener("mouseenter",()=>{

const target = item.dataset.target;

document.querySelectorAll(".column-4 .content").forEach(c=>c.classList.remove("active"));
document.getElementById(target).classList.add("active");

});

});


/* ===============================
   PROGRESSIVE MEGA MENU
=============================== */

const columns = document.querySelectorAll(".mega-column");

columns.forEach((column, index) => {

const links = column.querySelectorAll("a");

links.forEach(link => {

link.addEventListener("mouseenter", () => {

/* remove highlight in this column */
links.forEach(l => l.classList.remove("active"));
link.classList.add("active");

/* hide all deeper columns */
columns.forEach((col, i) => {

if(i > index) col.classList.remove("visible");

});

/* show next column */
if(columns[index + 1]){

columns[index + 1].classList.add("visible");

}

});

});

});



/* ===============================
   PROGRESSIVE MEGA MENU
=============================== */

const column1 = document.querySelector(".column-1");
const column2 = document.querySelector(".column-2");
const column3 = document.querySelector(".column-3");
const column4 = document.querySelector(".column-4");

/* default state */
column3?.classList.remove("visible");
column4?.classList.remove("visible");

/* COLUMN 1 → reveal column 2 only */
column1.querySelectorAll("a, .category").forEach(link=>{
link.addEventListener("mouseenter",()=>{

column3.classList.remove("visible");
column4.classList.remove("visible");

});
});

/* COLUMN 2 → reveal column 3 */
column2.querySelectorAll("a").forEach(link=>{
link.addEventListener("mouseenter",()=>{

column3.classList.add("visible");
column4.classList.remove("visible");

});
});

/* COLUMN 3 → reveal column 4 */
column3.querySelectorAll("a").forEach(link=>{
link.addEventListener("mouseenter",()=>{

column4.classList.add("visible");

});
});


document.addEventListener("DOMContentLoaded", function () {

  const banner = document.getElementById("financingBanner");
  const closeBtn = document.getElementById("financingClose");

  // Check if user already closed it
  if (localStorage.getItem("financingClosed") === "true") {
    banner.style.display = "none";
    document.body.style.paddingBottom = "0px";
  }

  closeBtn.addEventListener("click", function () {
    banner.style.display = "none";
    document.body.style.paddingBottom = "0px";
    localStorage.setItem("financingClosed", "true");
  });

});





document.addEventListener("DOMContentLoaded", () => {

  const overlay = document.getElementById("mobileOverlay");
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileClose = document.getElementById("mobileClose");

  // =========================
  // OPEN MENU
  // =========================
  hamburger.addEventListener("click", () => {
  mobileMenu.classList.add("active");
  overlay.classList.add("active");
  lockScroll(true);

  // 🔥 reset all dropdowns
  document.querySelectorAll('.mobile-item').forEach(item => {
    item.classList.remove('open');
  });
});

  // =========================
  // CLOSE MENU
  // =========================
  function closeMenu(){
    mobileMenu.classList.remove("active");
    overlay.classList.remove("active");
    lockScroll(false);
  }

  mobileClose.addEventListener("click", closeMenu);
  overlay.addEventListener("click", closeMenu);

  // =========================
  // ACCORDION (FIXED)
  // =========================
 document.querySelectorAll('.mobile-title').forEach(title => {

  // 🔥 skip direct links (no submenu)
  const subMenu = title.nextElementSibling;
  if (!subMenu || !subMenu.classList.contains('mobile-sub')) return;

  title.addEventListener('click', () => {

    const parent = title.closest('.mobile-item');

    // CLOSE OTHERS (clean UX)
    document.querySelectorAll('.mobile-item').forEach(item => {
      if (item !== parent) {
        item.classList.remove('open');
      }
    });

    // TOGGLE CURRENT
    parent.classList.toggle('open');

  });

});

});


// =========================
// SCROLL LOCK (FIXED)
// =========================
function lockScroll(lock){
  if(lock){
    document.body.classList.add("menu-open");
  } else {
    document.body.classList.remove("menu-open");
  }
}



const searchBtn = document.getElementById("mobileSearchBtn");
const searchBar = document.getElementById("mobileSearchBar");

if(searchBtn && searchBar){
  searchBtn.addEventListener("click", () => {

    searchBar.classList.toggle("active");

    const input = searchBar.querySelector("input");
    if(input){
      setTimeout(() => input.focus(), 200);
    }

  });
}






// =========================
// NAV SEARCH
// =========================

document.addEventListener("DOMContentLoaded", () => {

  const searchWrappers = document.querySelectorAll(".search-wrapper");

  // 🔥 SEARCH DATA
  const searchData = [

    // Roofing

    { name: "Premium Roofing", url: "/services/roofing.html" },
    { name: "Roofing Services", url: "/residential.html" },
    { name: "Roof Replacement", url: "/RoofingNavlinks/roofreplacement.html" },
    { name: "Inspection", url: "/RoofingNavlinks/roofinspection.html" },
    { name: "Extra Protection", url: "/RoofingNavlinks/premiumcoatings.html" },
    { name: "Warranties", url: "/RoofingNavlinks/roofingwarranties.html" },
    { name: "promotionals", url: "/RoofingNavlinks/roofingpromos.html" },
    { name: "Replacement vs Repair", url: "/RoofingNavlinks/whyreplacementnotrepair.html" },
    { name: "Protect Your Home Business", url: "/RoofingNavlinks/protectyourhomebusiness.html" },
    { name: "Material Type", url: "/RoofingNavlinks/materialtype.html" },
    { name: "Asphalt Shingles", url: "/RoofingNavlinks/asphaltshingle.html" },
    { name: "Metal Roofing", url: "/RoofingNavlinks/metalroofing.html" },

    // Siding

    { name: "Durable Siding", url: "/services/siding.html" },
    { name: "Siding Services", url: "/SidingNavlinks/vinylsiding.html" },
    { name: "Siding Replacement", url: "/SidingNavlinks/vinylsidingreplacement.html" },
    { name: "Siding Installation", url: "/SidingNavlinks/vinylsidinginstallation.html" },
    { name: "Siding Color", url: "/SidingNavlinks/vinylsidingcolor.html" },

    // Windows
    
    { name: "State Of the Art Windows", url: "/services/windows.html" },
    { name: "Window Services", url: "/WindowNavlinks/vinylwindows.html" },
    { name: "Window Replacement", url: "/WindowNavlinks/vinylwindowreplacement.html" },
    { name: "Window Installation", url: "/WindowNavlinks/vinylwindowinstallation.html" },
    { name: "Triple Pane Windows", url: "/WindowNavlinks/triplepanewindows.html" },
    { name: "Energy Efficient Windows", url: "/WindowNavlinks/energyefficientwindows.html" },

    // Doors

    { name: "Luxury Doors", url: "/services/doors.html" },
    { name: "Door Services", url: "/DoorNavlinks/entrydoors.html" },
    { name: "Sliding Patio Doors", url: "/DoorNavlinks/slidingpatiodoors.html" },
    { name: "French Patio Doors", url: "/DoorNavlinks/frenchpatiodoors.html" },
    { name: "Front Entry Doors", url: "/DoorNavlinks/frontentrydoors.html" },
    { name: "Steel Doors", url: "/DoorNavlinks/steeldoors.html" },

    // Gutters
    
    { name: "Exceptional Gutters", url: "/services/gutters.html" },
    { name: "Gutter Services", url: "/GutterNavlinks/gutterguards.html" },
    { name: "Gutter Replacement", url: "/GutterNavlinks/gutterreplacement.html" },
    { name: "Gutter Protection Systems", url: "/GutterNavlinks/gutterprotectionsystems.html" },
  ];

  searchWrappers.forEach(wrapper => {

    const input = wrapper.querySelector(".nav-search-input");
    const dropdown = wrapper.querySelector(".search-dropdown");

    if (!input || !dropdown) return;

    // ===============================
    // INPUT FILTER
    // ===============================
    input.addEventListener("input", () => {

      const value = input.value.toLowerCase().trim();
      dropdown.innerHTML = "";

      if (!value) {
        dropdown.classList.remove("active");
        return;
      }

      const results = searchData.filter(item =>
        item.name.toLowerCase().includes(value)
      );

      if (results.length === 0) {
        dropdown.classList.remove("active");
        return;
      }

      results.forEach(item => {
        const div = document.createElement("div");
        div.classList.add("search-item");
        div.textContent = item.name;

        div.addEventListener("click", () => {
          window.location.href = item.url;
        });

        dropdown.appendChild(div);
      });

      dropdown.classList.add("active");
    });

  });


  const searchIcon = document.querySelector('.mobile-search-icon');
const searchBar = document.querySelector('.mobile-search-bar');

searchIcon.addEventListener('click', () => {
  searchBar.classList.toggle('active');
});

  // ===============================
  // GLOBAL CLICK CLOSE
  // ===============================
  document.addEventListener("click", (e) => {
    document.querySelectorAll(".search-dropdown").forEach(drop => {
      if (!e.target.closest(".search-wrapper")) {
        drop.classList.remove("active");
      }
    });
  });

});




// ===============================
// MOBILE SEARCH ICON TOGGLE
// ===============================
const mobileSearchBtn = document.getElementById("mobileSearchBtn");
const mobileSearchBar = document.getElementById("mobileSearchBar");

if (mobileSearchBtn && mobileSearchBar) {

  mobileSearchBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    mobileSearchBar.classList.toggle("active");

    // 🔥 auto-focus when opened
    if (mobileSearchBar.classList.contains("active")) {
      const input = mobileSearchBar.querySelector(".nav-search-input");
      setTimeout(() => input?.focus(), 150);
    }
  });

  // Close when clicking outside
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#mobileSearchBar") && !e.target.closest("#mobileSearchBtn")) {
      mobileSearchBar.classList.remove("active");
    }
  });

}









document.addEventListener("DOMContentLoaded", () => {
  const fadeTargets = document.querySelectorAll(`
    section,
    .hero-card,
    .roof-img-wrap,
    .faq-item,
    .cost-card,
    .tip-card,
    .material-card,
    .review-card,
    .timeline-table,
    .contracting-image-wrapper,
    .bg-white.rounded-4,
    .glass-card,
    .service-hero-slider-wrapper
  `);

  fadeTargets.forEach(el => {
    if (
      el.closest('.navbar') ||
      el.closest('.mobile-menu') ||
      el.closest('.mega-menu') ||
      el.closest('.simple-dropdown-menu') ||
      el.closest('.modal') ||
      el.closest('.financing-banner') ||
      el.classList.contains('hero-overlay') ||
      el.id === 'mobileOverlay'
    ) {
      return;
    }

    el.classList.add("fade-in-section");
  });

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      obs.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -60px 0px"
  });

  document.querySelectorAll(".fade-in-section").forEach(el => {
    observer.observe(el);
  });
});


const scrollBtn = document.getElementById("scrollTopBtn");

// detect hero section height
const hero = document.querySelector(".hero");

window.addEventListener("scroll", () => {

  if (!hero) return;

  const heroBottom = hero.offsetHeight;

  if (window.scrollY > heroBottom) {
    scrollBtn.classList.add("show");
  } else {
    scrollBtn.classList.remove("show");
  }

});

// scroll to top on click
scrollBtn.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});



/* ================= SLOT MACHINE ================= */

document.addEventListener("DOMContentLoaded", () => {

  const slot = document.getElementById("slotMachine");
  if(!slot) return;

  const digits = slot.querySelectorAll(".digit[data-digit]");

  // build reels
  digits.forEach(d => {
    const target = parseInt(d.dataset.digit);

    const reel = document.createElement("div");
    reel.classList.add("digit-inner");

    // create 0–9 repeated for spin illusion
    for(let i = 0; i < 20; i++){
      const num = document.createElement("span");
      num.textContent = i % 10;
      reel.appendChild(num);
    }

    d.appendChild(reel);

    d.reel = reel;
    d.target = target;
  });

  let hasPlayed = false;

  function animateSlots(){

    if(hasPlayed) return;
    hasPlayed = true;

    digits.forEach((d, index) => {

      setTimeout(() => {

        const offset = (20 - (10 - d.target)) * 48;

        d.reel.style.transform = `translateY(-${offset}px)`;
        d.classList.add("active");

      }, index * 200); // stagger effect

    });

  }

  // scroll trigger
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        animateSlots();
      }
    });
  }, { threshold: 0.4 });

  observer.observe(slot);

});

