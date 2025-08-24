 // ---------- Helpers ----------
    const el = id => document.getElementById(id);
    const create = (tag, cls) => { const e = document.createElement(tag); if(cls) e.className = cls; return e; };
    const sanitize = s => (s||'').toString();

    // ---------- Live data binding ----------
    function refreshHeader(){
      el('vName').textContent = sanitize(el('name').value) || 'Your Name';
      el('vHeadline').textContent = sanitize(el('headline').value) || 'Your headline here';

      const phone = sanitize(el('phone').value);
      const email = sanitize(el('email').value);
      const li = sanitize(el('linkedin').value);
      const loc = sanitize(el('location').value);
      el('vPhone').textContent = phone ? '📞 ' + phone : '';
      el('vEmail').textContent = email ? '✉️ ' + email : '';
      el('vLinkedin').textContent = li ? '🔗 ' + li : '';
      el('vLocation').textContent = loc ? '📍 ' + loc : '';

      // Name color
      el('vName').style.color = el('namePicker').value || '#111827';
    }

    function refreshSummary(){
      const s = sanitize(el('summary').value).trim();
      el('vSummary').textContent = s || 'Write a short professional summary...';
    }

    function refreshSkills(){
      const wrapper = el('vSkills');
      wrapper.innerHTML='';
      const items = sanitize(el('skills').value).split(',').map(x=>x.trim()).filter(Boolean);
      items.forEach(t=>{ const chip=create('span','tag'); chip.textContent=t; wrapper.appendChild(chip); });
    }

    function renderList(srcId, targetId, mapper){
      const src = el(srcId);
      const list = Array.from(src.querySelectorAll('.item'));
      const target = el(targetId);
      target.innerHTML = '';
      list.forEach(item=> target.appendChild(mapper(item)) );
    }

    // ---------- Dynamic blocks creators ----------
    function addEdu(pref={}){
      const wrap = el('eduList');
      const item = create('div','item'); item.classList.add('item');
      item.innerHTML = `
        <div class="row">
          <div class="field"><label>Degree</label><input type="text" class="degree" placeholder="MCA" value="${pref.degree||''}"></div>
          <div class="field"><label>Institute</label><input type="text" class="inst" placeholder="University" value="${pref.inst||''}"></div>
          <div class="field"><label>CGPA / Score</label><input type="text" class="score" placeholder="8.16 / 10" value="${pref.score||''}"></div>
        </div>
        <div class="row">
          <div class="field"><label>Location</label><input type="text" class="place" placeholder="City, State" value="${pref.place||''}"></div>
          <div class="field"><label>Dates</label><input type="text" class="dates" placeholder="2021–2024" value="${pref.dates||''}"></div>
          <div class="field"><label>Status</label><input type="text" class="status" placeholder="Pursuing / Completed" value="${pref.status||''}"></div>
        </div>
        <div class="item-actions"><button class="ghost" onclick="this.closest('.item').remove(); updateAll()">Remove</button></div>`;
      wrap.appendChild(item); updateAll();
    }

    function addProject(pref={}){
      const wrap = el('projList');
      const item = create('div','item');
      item.innerHTML = `
        <div class="field"><label>Project Title</label><input type="text" class="title" placeholder="Amazon Clone" value="${pref.title||''}"></div>
        <div class="field"><label>Summary (1–2 lines)</label><textarea class="desc" placeholder="Built using HTML, CSS, JS & React; deployed on GitHub Pages.">${pref.desc||''}</textarea></div>
        <div class="item-actions"><button class="ghost" onclick="this.closest('.item').remove(); updateAll()">Remove</button></div>`;
      wrap.appendChild(item); updateAll();
    }

    function addIntern(pref={}){
      const wrap = el('internList');
      const item = create('div','item');
      item.innerHTML = `
        <div class="row">
          <div class="field"><label>Role</label><input type="text" class="role" placeholder="Artificial Intelligence Intern" value="${pref.role||''}"></div>
          <div class="field"><label>Organization</label><input type="text" class="org" placeholder="IBM / Microsoft" value="${pref.org||''}"></div>
          <div class="field"><label>Dates</label><input type="text" class="dates" placeholder="May 2025" value="${pref.dates||''}"></div>
        </div>
        <div class="field"><label>Notes</label><textarea class="notes" placeholder="Virtual internship (1 month).">${pref.notes||''}</textarea></div>
        <div class="item-actions"><button class="ghost" onclick="this.closest('.item').remove(); updateAll()">Remove</button></div>`;
      wrap.appendChild(item); updateAll();
    }

    function addCourse(pref={}){
      const wrap = el('courseList');
      const item = create('div','item');
      item.innerHTML = `
        <div class="row">
          <div class="field"><label>Course</label><input type="text" class="course" placeholder="C Programming" value="${pref.course||''}"></div>
          <div class="field"><label>Provider</label><input type="text" class="org" placeholder="Great Learning / ISRO" value="${pref.org||''}"></div>
          <div class="field"><label>Status/Year</label><input type="text" class="year" placeholder="2025" value="${pref.year||''}"></div>
        </div>
        <div class="item-actions"><button class="ghost" onclick="this.closest('.item').remove(); updateAll()">Remove</button></div>`;
      wrap.appendChild(item); updateAll();
    }

    function addAchievement(pref={}){
      const wrap = el('achList');
      const item = create('div','item');
      item.innerHTML = `
        <div class="field"><label>Achievement</label><input type="text" class="ach" placeholder="Solved 300+ problems on LeetCode" value="${pref.ach||''}"></div>
        <div class="item-actions"><button class="ghost" onclick="this.closest('.item').remove(); updateAll()">Remove</button></div>`;
      wrap.appendChild(item); updateAll();
    }

    function addLanguage(pref={}){
      const wrap = el('langList');
      const item = create('div','item');
      item.innerHTML = `
        <div class="row">
          <div class="field"><label>Language</label><input type="text" class="lang" placeholder="English" value="${pref.lang||''}"></div>
          <div class="field"><label>Proficiency</label>
            <select class="level">
              <option ${pref.level==='Basic'?'selected':''}>Basic</option>
              <option ${pref.level==='Conversational'?'selected':''}>Conversational</option>
              <option ${pref.level==='Fluent'?'selected':''}>Fluent</option>
              <option ${pref.level==='Native'?'selected':''}>Native</option>
            </select>
          </div>
          <div></div>
        </div>
        <div class="item-actions"><button class="ghost" onclick="this.closest('.item').remove(); updateAll()">Remove</button></div>`;
      wrap.appendChild(item); updateAll();
    }

    // ---------- Renderers for preview ----------
    function mapEdu(item){
      const degree = item.querySelector('.degree').value;
      const inst = item.querySelector('.inst').value;
      const score = item.querySelector('.score').value;
      const place = item.querySelector('.place').value;
      const dates = item.querySelector('.dates').value;
      const status = item.querySelector('.status').value;
      const box = create('div','item-line');
      box.innerHTML = `<b>${degree || ''}</b> — ${inst || ''}${score?` | CGPA: ${score}`:''}<br><span class="small">${dates || ''}${place?` | ${place}`:''}${status?` | ${status}`:''}</span>`;
      return box;
    }

    function mapProject(item){
      const title = item.querySelector('.title').value;
      const desc = item.querySelector('.desc').value;
      const box = create('div','item-line');
      box.innerHTML = `<b>${title || ''}</b><br><span class="small">${desc || ''}</span>`;
      return box;
    }

    function mapIntern(item){
      const role = item.querySelector('.role').value;
      const org = item.querySelector('.org').value;
      const dates = item.querySelector('.dates').value;
      const notes = item.querySelector('.notes').value;
      const box = create('div','item-line');
      box.innerHTML = `<b>${role || ''}</b> — ${org || ''}<br><span class="small">${dates || ''}${notes?` | ${notes}`:''}</span>`;
      return box;
    }

    function mapCourse(item){
      const c = item.querySelector('.course').value;
      const o = item.querySelector('.org').value;
      const y = item.querySelector('.year').value;
      const box = create('div','item-line');
      box.innerHTML = `<b>${c || ''}</b>${o?` — ${o}`:''}${y?` (${y})`:''}`;
      return box;
    }

    function mapAchievement(item){
      const a = item.querySelector('.ach').value;
      const box = create('div','item-line');
      box.textContent = a || '';
      return box;
    }

    function mapLanguage(item){
      const l = item.querySelector('.lang').value;
      const level = item.querySelector('.level').value;
      const box = create('div','item-line');
      box.textContent = `${l || ''}${level?` — ${level}`:''}`;
      return box;
    }

    function updateAll(){
      refreshHeader();
      refreshSummary();
      refreshSkills();
      renderList('eduList','vEdu',mapEdu);
      renderList('projList','vProj',mapProject);
      renderList('internList','vIntern',mapIntern);
      renderList('courseList','vCourse',mapCourse);
      renderList('achList','vAch',mapAchievement);
      renderList('langList','vLang',mapLanguage);
    }

    // ---------- Events & UI wiring ----------
    ;['name','headline','phone','email','linkedin','location','summary','skills','namePicker'].forEach(id=>{
      el(id).addEventListener('input',updateAll);
    });

    // Photo upload
    el('photo').addEventListener('change', (e)=>{
      const f = e.target.files?.[0];
      if(!f) return;
      const reader = new FileReader();
      reader.onload = () => { const a = el('avatar'); a.src = reader.result; a.style.display='block'; };
      reader.readAsDataURL(f);
    });

    // Print / Save PDF
    el('btnPrint').addEventListener('click', ()=> window.print());

    // Reset
    el('btnReset').addEventListener('click', ()=>{ if(confirm('Clear all fields?')) location.reload(); });

    // Accent color theming
    el('accentPicker').addEventListener('input', (e)=>{
      const c = e.target.value; document.documentElement.style.setProperty('--accent', c);
      // Also adjust soft background for tags
      try {
        const rgb = hexToRgb(c);
        if(rgb){
          const soft = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.12)`;
          document.documentElement.style.setProperty('--accent-soft', soft);
        }
      } catch {}
    });

    function hexToRgb(hex){
      const v = hex.replace('#','');
      const bigint = parseInt(v, 16);
      if(v.length===6){
        return { r:(bigint>>16)&255, g:(bigint>>8)&255, b:bigint&255 };
      }
      return null;
    }

    // ---------- AI Summary Suggestion (client-side templating) ----------
    el('btnSuggest').addEventListener('click', ()=>{
      const name = sanitize(el('name').value) || 'Candidate';
      const headline = sanitize(el('headline').value);
      const skills = sanitize(el('skills').value).split(',').map(s=>s.trim()).filter(Boolean);
      const projCount = el('projList').querySelectorAll('.item').length;
      const internCount = el('internList').querySelectorAll('.item').length;
      const topSkills = skills.slice(0,5).join(', ');

      const variants = [
        `${name} is an MCA graduate with a strong foundation in software development and problem-solving. Proficient in ${topSkills}. Hands-on experience across ${projCount||'multiple'} academic projects${internCount?` and ${internCount} internships`:''}. Known for being a quick learner, collaborative team player, and delivering clean, maintainable code. Seeking an entry-level role to build impactful products.`,
        `Detail-oriented ${headline || 'software engineer'} with practical exposure to modern web development. Comfortable with ${topSkills}. Built ${projCount||'several'} end-to-end projects${internCount?` and completed ${internCount} internships`:''}, focusing on usability, performance, and code quality. Eager to contribute to a fast-paced engineering team.`,
        `Motivated fresher with MCA background and strong fundamentals in DS & Algorithms. Skilled in ${topSkills}. Experience includes ${projCount||'academic'} projects${internCount?` and internships`:''} where I collaborated with peers, wrote testable code, and deployed features. Actively learning and ready to take ownership early.`
      ];
      const pick = variants[Math.floor(Math.random()*variants.length)];
      el('summary').value = pick;
      refreshSummary();
    });

    // ---------- Seed with a sample row so users see structure ----------
    addEdu({degree:'MCA', inst:'BPUT', score:'', place:'Odisha', dates:'', status:'Pursuing'});
    addEdu({degree:'B.Sc. Mathematics', inst:'Utkal University', score:'8.16/10', place:'Odisha', dates:'2021–2024', status:'Completed'});
    addProject({title:'Online Portfolio Website', desc:'Developed a personal portfolio using HTML, CSS & JavaScript. Deployed via GitHub Pages.'});
    addProject({title:'Amazon Clone', desc:'Responsive e-commerce UI using HTML, CSS, JavaScript & React basics.'});
    addIntern({role:'Artificial Intelligence Intern', org:'IBM', dates:'May 2025', notes:'Virtual internship (1 month).'});
    addIntern({role:'Artificial Intelligence Intern', org:'Microsoft', dates:'June 2025', notes:'Virtual internship (1 month).'});
    addCourse({course:'C Programming', org:'Great Learning', year:'2025'});
    addCourse({course:'Python', org:'ISRO', year:'2025'});
    addAchievement({ach:'Solved 300+ problems on LeetCode & GfG'});
    addLanguage({lang:'English', level:'Fluent'});
    addLanguage({lang:'Hindi', level:'Fluent'});
    addLanguage({lang:'Odia', level:'Fluent'});

    // Initial contact text
    updateAll();