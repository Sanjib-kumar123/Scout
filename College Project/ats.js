  const form = document.getElementById("resumeForm");
  const fileInput = document.getElementById("resumeFile");
  const errorMsg = document.getElementById("errorMsg");
  const resetBtn = document.getElementById("resetBtn");

  const aiPanel = document.getElementById("aiPanel");
  const dots = [document.getElementById("d1"),document.getElementById("d2"),document.getElementById("d3"),document.getElementById("d4")];
  const progress = document.getElementById("progress");
  const thinking = document.getElementById("thinking");

  const resultDiv = document.getElementById("result");
  const scoreCircle = document.getElementById("scoreCircle");
  const scoreCaption = document.getElementById("scoreCaption");
  const suggestionsList = document.getElementById("suggestionsList");
  const highlightsDiv = document.getElementById("highlights");

  const sections = {
    Profile: /profile|professional\s*summary|summary|objective/i,
    Skills: /skills?/i,
    Strengths: /strengths?|core\s*competencies|key\s*strengths?/i,
    Projects: /projects?/i,
    Experience: /experience|employment|work\s*history/i,
    Education: /education|academics|qualification/i,
    Languages: /languages?/i,
    Courses: /courses?|certifications?/i,
    Extracurriculars: /extra\s*curricular|activities|achievements/i
  };

  const contactPatterns = {
    Email: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
    Phone: /\+?\d{10,}|\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/,
    LinkedIn: /linkedin\.com\/in\/[^\s)]+|linkedin\.com/i,
    LocationWords: /address|location|based\s+in|residing|city|state|country/i,
    IconPhone: /☎|📞|📱|\u260E|\u1F4DE/,
    IconEmail: /✉|📧|\u2709|\u1F4E7/,
    IconLink: /🔗|\u1F517/,
    IconPin: /📍|\u1F4CD/
  };

  const qualifications = [
    /(^|\b)MCA(\b|$)/i,/(^|\b)MBA(\b|$)/i,/(^|\b)B\.?Tech(\b|$)/i,/(^|\b)BTech(\b|$)/i,
    /(AI[\s\/-]*ML|Artificial\s*Intelligence\s*&?\s*Machine\s*Learning)/i,
    /(Architecture|B\.?Arch|BArch)/i,/(CSE|Computer\s*Science\s*(Engineering)?)/i
  ];

  const hardSkillKeywords = [
    "Java","Python","C++","JavaScript","TypeScript","SQL","HTML","CSS","React","Node","Django","Spring",
    "Data Analysis","Machine Learning","Excel","Power BI","Figma","Adobe","AWS","Git"
  ];

  const escapeRegExp = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

  const weights = {
    contact: 12, profile: 10, skills: 20, strengths: 8, qualifications: 15,
    projects: 10, experience: 15, languages: 5, courses: 3, extras: 2
  };

  resetBtn.addEventListener("click", ()=>{
    form.reset();
    errorMsg.textContent = "";
    aiPanel.style.display = "none";
    resultDiv.style.display = "none";
    suggestionsList.innerHTML = "";
    highlightsDiv.textContent = "—";
    scoreCircle.textContent = "0%";
    scoreCircle.style.background = "conic-gradient(#ff8a00 0deg,#424242 0deg 360deg)";
    progress.style.width = "0%";
    dots.forEach(d=>d.classList.remove("active"));
  });

  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    errorMsg.textContent = "";
    suggestionsList.innerHTML = "";
    resultDiv.style.display = "none";

    const file = fileInput.files[0];
    if(!file){ errorMsg.textContent = "⚠ Please upload a resume file (PDF/TXT)."; return; }

    if(!/^(application\/pdf|text\/plain)$/i.test(file.type)){
      errorMsg.textContent = "⚠ Invalid file. Only PDF or TXT allowed.";
      return;
    }

    runAISteps();

    if(file.type === "text/plain"){
      const fr = new FileReader();
      fr.onload = ()=> setTimeout(()=> analyze(fr.result||""), 2600);
      fr.readAsText(file);
    } else {
      const fr = new FileReader();
      fr.onload = async function(){
        try{
          const bytes = new Uint8Array(this.result);
          const pdf = await pdfjsLib.getDocument(bytes).promise;
          if(pdf.numPages > 2){
            stopAI("⚠ Only up to 2-page PDF resumes are allowed.");
            return;
          }
          let text="";
          for(let i=1;i<=pdf.numPages;i++){
            const page = await pdf.getPage(i);
            const tc = await page.getTextContent();
            text += tc.items.map(it=>it.str).join(" ") + " ";
          }
          setTimeout(()=> analyze(text||""), 2600);
        }catch(err){
          console.error(err);
          stopAI("❌ Failed to read PDF. Try another file or export as text.");
        }
      };
      fr.readAsArrayBuffer(file);
    }
  });

  function runAISteps(){
    aiPanel.style.display = "block";
    dots.forEach(d=>d.classList.remove("active"));
    progress.style.width = "0%";
    thinking.style.opacity = "1";

    setTimeout(()=>{ dots[0].classList.add("active"); progress.style.width="18%"; }, 250);
    setTimeout(()=>{ dots[1].classList.add("active"); progress.style.width="45%"; }, 950);
    setTimeout(()=>{ dots[2].classList.add("active"); progress.style.width="72%"; }, 1650);
    setTimeout(()=>{ dots[3].classList.add("active"); progress.style.width="90%"; }, 2300);
  }

  function stopAI(message){
    aiPanel.style.display = "none";
    errorMsg.textContent = message || "";
  }

  function finishAI(){
    progress.style.width="100%";
    thinking.style.opacity="0.35";
  }

  function analyze(text){
    const content = (text||"").replace(/\s+/g," ").trim();

    const hits = [];

    let contactScore = 0;
    const contactFound = [];
    for(const [k,pat] of Object.entries(contactPatterns)){
      if(pat.test(content)){
        contactScore += (weights.contact/4);
        contactFound.push(k);
      }
    }
    contactScore = Math.min(weights.contact, contactScore);
    if(contactFound.length) hits.push(...contactFound.map(h=>`Contact: ${h}`));

    const secHit = {};
    for(const [name,rx] of Object.entries(sections)){
      secHit[name] = rx.test(content);
      if(secHit[name]) hits.push(name);
    }

    let qualScore = 0;
    const qualFound = [];
    qualifications.forEach(rx=>{
      if(rx.test(content)){ qualScore += weights.qualifications/3; qualFound.push(content.match(rx)[0]);}
    });
    qualScore = Math.min(weights.qualifications, qualScore);
    if(qualFound.length) hits.push(...qualFound.map(q=>`Qualification: ${q.toString()}`));

    let skillScore = 0;
    const hardHits = [];
    hardSkillKeywords.forEach(k=>{
      const re = new RegExp(`\\b${escapeRegExp(k)}\\b`,"i");
      if(re.test(content)) hardHits.push(k);
    });
    const uniqueHardHits = [...new Set(hardHits)];
    if(uniqueHardHits.length){
      const per = Math.max(1, Math.floor(weights.skills/Math.min(10, uniqueHardHits.length+2)));
      skillScore = Math.min(weights.skills, per * uniqueHardHits.length);
      hits.push(`Skills: ${uniqueHardHits.slice(0,10).join(", ")}`);
    }

    const strengthsScore = secHit.Strengths ? weights.strengths : 0;
    const projectsScore  = secHit.Projects  ? weights.projects  : 0;
    const experienceScore= secHit.Experience? weights.experience: 0;
    const profileScore   = secHit.Profile   ? weights.profile   : 0;
    const langScore      = secHit.Languages ? weights.languages : 0;
    const courseScore    = secHit.Courses   ? weights.courses   : 0;
    const extrasScore    = secHit.Extracurriculars ? weights.extras : 0;
    const eduBump        = secHit.Education && qualScore>0 ? 2 : 0;

    let score = Math.round(
      contactScore + profileScore + skillScore + strengthsScore + qualScore +
      projectsScore + experienceScore + langScore + courseScore + extrasScore + eduBump
    );

    if(score < 20) score = 20;
    score = Math.min(100, score);

    const suggestions = [];
    if(contactScore < weights.contact*0.75){
      suggestions.push("Add clear contact details: email, phone, city, and LinkedIn profile.");
    } else if(!/linkedin\.com/i.test(content)){
      suggestions.push("Include a LinkedIn profile link for credibility.");
    }
    if(!secHit.Profile) suggestions.push("Add a 2–3 line professional summary at the top (role, years, impact).");
    if(uniqueHardHits.length < 5) suggestions.push("Expand skills with measurable tools (e.g., Python, SQL, React, AWS, Git).");
    if(strengthsScore === 0) suggestions.push("Add a 'Strengths' section with 4–6 targeted, role-relevant strengths.");
    if(projectsScore === 0) suggestions.push("Showcase 2–3 projects with outcomes (metrics, users, revenue, speed-ups).");
    if(experienceScore === 0) suggestions.push("Add experience bullets with action verbs and numbers (e.g., 'Improved X by 30%').");
    if(qualScore === 0) suggestions.push("Mention degrees/streams clearly (e.g., B.Tech CSE, MBA, MCA, AI/ML).");
    if(langScore === 0) suggestions.push("List languages (programming & spoken) if relevant.");
    if(courseScore === 0) suggestions.push("Add key courses/certifications (Coursera, AWS, Google, etc.).");
    if(extrasScore === 0) suggestions.push("Add extracurriculars/awards to show initiative and leadership.");

    finishAI();
    setTimeout(()=>{
      aiPanel.style.display = "none";
      showResults(score, hits, suggestions);
    }, 450);
  }

  function showResults(score, hits, suggestions){
    resultDiv.style.display = "block";

    // ----- ONLY CHANGE: color based on score -----
    let innerColor = "red";            // ≤ 40
    if(score > 70) innerColor = "green";      // > 70
    else if(score > 40) innerColor = "orange"; // 41–70
    // --------------------------------------------

    // Animate score circle
    let current = 0;
    const timer = setInterval(()=>{
      if(current >= score){ clearInterval(timer); return; }
      current++;
      scoreCircle.textContent = current + "%";
      scoreCircle.style.background =
        `conic-gradient(${innerColor} ${current*3.6}deg, #424242 ${current*3.6}deg 360deg)`;
    }, 12);

    // Caption
    scoreCaption.textContent =
      score >= 85 ? "Excellent match — recruiter ready!"
    : score >= 70 ? "Strong match — a few tweaks will nail it."
    : score >= 55 ? "Decent match — improve sections highlighted below."
    : score >= 40 ? "Weak match — add skills, projects and metrics."
    : "Low match — restructure and add missing sections.";

    // Highlights
    if(hits.length){
      highlightsDiv.innerHTML = hits.slice(0,18).map(h=>`<span class="pill">${escapeHTML(h)}</span>`).join(" ");
    } else {
      highlightsDiv.textContent = "—";
    }

    // Suggestions
    suggestionsList.innerHTML = "";
    suggestions.slice(0,10).forEach(s=>{
      const li = document.createElement("li");
      li.textContent = s;
      suggestionsList.appendChild(li);
    });
  }

  function escapeHTML(s){
    return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  }