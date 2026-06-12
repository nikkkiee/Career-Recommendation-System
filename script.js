/* ─── STATE ────────────────────────────────────────────── */
const answers = {
  fields: [], strengths: [], education: null, experience: 0,
  priority: null, income: 10, vision: '',
  environment: null, teamSize: null, travel: 30, risk: null, extra: ''
};
let currentStep = 1;

/* ─── SLIDER ───────────────────────────────────────────── */
function updateSlider(el, valId) {
  document.getElementById(valId).textContent = el.value;
  const pct = ((el.value - el.min) / (el.max - el.min)) * 100;
  el.style.setProperty('--pct', pct + '%');

  if (el.id === 'exp-slider') answers.experience = +el.value;
  if (el.id === 'income-slider') answers.income = +el.value;
  if (el.id === 'travel-slider') answers.travel = +el.value;
}

/* ─── MULTI SELECT ─────────────────────────────────────── */
function bindMultiSelect(gridId, arr) {
  document.getElementById(gridId).querySelectorAll('[data-val]').forEach(el => {
    el.addEventListener('click', () => {
      el.classList.toggle('selected');
      const v = el.dataset.val;
      if (arr.includes(v)) arr.splice(arr.indexOf(v), 1);
      else arr.push(v);
    });
  });
}

function bindSingleSelect(gridId, key) {
  document.getElementById(gridId).querySelectorAll('[data-val]').forEach(el => {
    el.addEventListener('click', () => {
      document.querySelectorAll(`#${gridId} [data-val]`).forEach(x => x.classList.remove('selected'));
      el.classList.add('selected');
      answers[key] = el.dataset.val;
    });
  });
}

/* ─── BINDINGS ─────────────────────────────────────────── */
bindMultiSelect('field-grid', answers.fields);
bindMultiSelect('strength-grid', answers.strengths);
bindSingleSelect('edu-grid', 'education');
bindSingleSelect('priority-grid', 'priority');
bindSingleSelect('env-grid', 'environment');
bindSingleSelect('team-grid', 'teamSize');
bindSingleSelect('risk-grid', 'risk');

/* ─── STEP NAVIGATION ──────────────────────────────────── */
function setStep(n) {
  currentStep = n;

  document.querySelectorAll('.step-page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + n)?.classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function nextStep(from) {
  if (from === 1 && answers.fields.length === 0) {
    alert('Please select at least one field!');
    return;
  }
  setStep(from + 1);
}

function prevStep(from) {
  setStep(from - 1);
}

/* ─── 🚀 SUBMIT FORM (FINAL FIXED) ─────────────────────── */
function submitForm() {

  answers.vision = document.getElementById("vision-input").value;

  document.getElementById('loading-screen').style.display = 'block';

  fetch("http://127.0.0.1:8000/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(answers)
  })
    .then(res => {
      if (!res.ok) {
        throw new Error("Server error");
      }
      return res.json();
    })
    .then(data => {
      if (!data || !Array.isArray(data.careers)) {
        console.error("Invalid response:", data);
        alert("Backend error. Check console.");
        return;
      }

      const formatted = formatBackendData(data.careers);
      showResults(formatted);
    })
    .catch(err => {
      console.error(err);
      alert("Error connecting to backend");
    });

  /* ─── 🔥 DATA MAPPING ─────────────────────────────────── */
  function formatBackendData(careers) {
    return careers.map(c => ({
      title: c.title,
      match: Math.round(c.score * 100),
      icon: getIcon(c.field),
      desc: getDescription(c.title),
      skills: getSkills(c.title),
      salary: getSalary(c.title),
      growth: "High",
      demand: "High"
    }));
  }

  /* ─── HELPERS ─────────────────────────────────────────── */
  function getIcon(field) {
    return {
      tech: "💻",
      design: "🎨",
      business: "📊",
      marketing: "📱"
    }[field] || "🚀";
  }

  function getDescription(title) {
    return {
      "AI Engineer": "Build intelligent AI systems",
      "Software Engineer": "Develop scalable applications",
      "Startup Founder": "Build your own startup",
      "UX Designer": "Design user experiences",
      "Content Creator": "Create engaging content"
    }[title] || "Exciting career opportunity";
  }

  function getSkills(title) {
    return {
      "AI Engineer": ["Python", "ML", "AI"],
      "Software Engineer": ["Coding", "DSA"],
      "Startup Founder": ["Leadership", "Business"],
      "UX Designer": ["Figma", "UI"],
      "Content Creator": ["Creativity", "Editing"]
    }[title] || ["Skill"];
  }

  function getSalary(title) {
    return {
      "AI Engineer": "₹12–50 LPA",
      "Software Engineer": "₹8–40 LPA",
      "Startup Founder": "Unlimited",
      "UX Designer": "₹6–25 LPA",
      "Content Creator": "₹0–∞"
    }[title] || "₹5–20 LPA";
  }