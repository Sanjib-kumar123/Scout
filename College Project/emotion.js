const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
  const MIN_SCORE = 0.7; // minimum face confidence
  const REFRESH_MS = 125; // detection interval
  const SMOOTHING = 5;    // how many frames we smooth over for stable dominant emotion

  // 12 books per emotion
  const BOOKS = {
    neutral: [
      {t:'To Kill a Mockingbird', a:'Harper Lee'},
      {t:'Sapiens', a:'Yuval Noah Harari'},
      {t:'The Night Circus', a:'Erin Morgenstern'},
      {t:'The Martian', a:'Andy Weir'},
      {t:'Project Hail Mary', a:'Andy Weir'},
      {t:'Circe', a:'Madeline Miller'},
      {t:'Pachinko', a:'Min Jin Lee'},
      {t:'Homegoing', a:'Yaa Gyasi'},
      {t:'The Goldfinch', a:'Donna Tartt'},
      {t:'Educated', a:'Tara Westover'},
      {t:'The Shadow of the Wind', a:'Carlos Ruiz Zafón'},
      {t:'The Night Watchman', a:'Louise Erdrich'}
    ],
    happy: [
      {t:'The Alchemist', a:'Paulo Coelho'},
      {t:'A Man Called Ove', a:'Fredrik Backman'},
      {t:'The Rosie Project', a:'Graeme Simsion'},
      {t:'The Guernsey Literary and Potato Peel Pie Society', a:'Shaffer & Barrows'},
      {t:'Good Omens', a:'Neil Gaiman & Terry Pratchett'},
      {t:'The House in the Cerulean Sea', a:'TJ Klune'},
      {t:"Where'd You Go, Bernadette", a:'Maria Semple'},
      {t:'Little Women', a:'Louisa May Alcott'},
      {t:'Anne of Green Gables', a:'L. M. Montgomery'},
      {t:'Pride and Prejudice', a:'Jane Austen'},
      {t:'Eleanor Oliphant Is Completely Fine', a:'Gail Honeyman'},
      {t:'The Happiness Project', a:'Gretchen Rubin'}
    ],
    sad: [
      {t:'The Fault in Our Stars', a:'John Green'},
      {t:'A Little Life', a:'Hanya Yanagihara'},
      {t:'Norwegian Wood', a:'Haruki Murakami'},
      {t:'The Kite Runner', a:'Khaled Hosseini'},
      {t:'The Book Thief', a:'Markus Zusak'},
      {t:'All the Light We Cannot See', a:'Anthony Doerr'},
      {t:'Never Let Me Go', a:'Kazuo Ishiguro'},
      {t:'The Lovely Bones', a:'Alice Sebold'},
      {t:'Of Mice and Men', a:'John Steinbeck'},
      {t:'Bridge to Terabithia', a:'Katherine Paterson'},
      {t:'When Breath Becomes Air', a:'Paul Kalanithi'},
      {t:'The Road', a:'Cormac McCarthy'}
    ],
    angry: [
      {t:'The Hate U Give', a:'Angie Thomas'},
      {t:'1984', a:'George Orwell'},
      {t:'Fahrenheit 451', a:'Ray Bradbury'},
      {t:'The Handmaid\'s Tale', a:'Margaret Atwood'},
      {t:'Just Mercy', a:'Bryan Stevenson'},
      {t:'Animal Farm', a:'George Orwell'},
      {t:'Between the World and Me', a:'Ta-Nehisi Coates'},
      {t:'We Should All Be Feminists', a:'Chimamanda Ngozi Adichie'},
      {t:'The Subtle Art of Not Giving a F*ck', a:'Mark Manson'},
      {t:'The Nickel Boys', a:'Colson Whitehead'},
      {t:'Beloved', a:'Toni Morrison'},
      {t:'Stamped from the Beginning', a:'Ibram X. Kendi'}
    ],
    fearful: [
      {t:'Daring Greatly', a:'Brené Brown'},
      {t:'Feel the Fear and Do It Anyway', a:'Susan Jeffers'},
      {t:'Atomic Habits', a:'James Clear'},
      {t:'The Power of Now', a:'Eckhart Tolle'},
      {t:'The Gifts of Imperfection', a:'Brené Brown'},
      {t:'Who Moved My Cheese?', a:'Spencer Johnson'},
      {t:"Man's Search for Meaning", a:'Viktor Frankl'},
      {t:'Big Magic', a:'Elizabeth Gilbert'},
      {t:'Grit', a:'Angela Duckworth'},
      {t:'Deep Work', a:'Cal Newport'},
      {t:'Mindset', a:'Carol Dweck'},
      {t:'The Courage to Be Disliked', a:'Ichiro Kishimi & Fumitake Koga'}
    ],
    disgusted: [
      {t:'Catch-22', a:'Joseph Heller'},
      {t:"The Hitchhiker's Guide to the Galaxy", a:'Douglas Adams'},
      {t:"Cat's Cradle", a:'Kurt Vonnegut'},
      {t:'Fight Club', a:'Chuck Palahniuk'},
      {t:'Brave New World', a:'Aldous Huxley'},
      {t:'Snow Crash', a:'Neal Stephenson'},
      {t:'The Circle', a:'Dave Eggers'},
      {t:'So You\'ve Been Publicly Shamed', a:'Jon Ronson'},
      {t:'Nickel and Dimed', a:'Barbara Ehrenreich'},
      {t:'Thank You for Arguing', a:'Jay Heinrichs'},
      {t:'White Noise', a:'Don DeLillo'},
      {t:'The Sellout', a:'Paul Beatty'}
    ],
    surprised: [
      {t:'Gone Girl', a:'Gillian Flynn'},
      {t:'And Then There Were None', a:'Agatha Christie'},
      {t:'The Girl with the Dragon Tattoo', a:'Stieg Larsson'},
      {t:'The Silent Patient', a:'Alex Michaelides'},
      {t:'Dark Matter', a:'Blake Crouch'},
      {t:'Recursion', a:'Blake Crouch'},
      {t:'Annihilation', a:'Jeff VanderMeer'},
      {t:'Shutter Island', a:'Dennis Lehane'},
      {t:'The Da Vinci Code', a:'Dan Brown'},
      {t:'The Woman in the Window', a:'A. J. Finn'},
      {t:'The 7½ Deaths of Evelyn Hardcastle', a:'Stuart Turton'},
      {t:'The Last Thing He Told Me', a:'Laura Dave'}
    ]
  };

  // ====== STATE ======
  let stream = null;
  let running = false;
  let paused = false;
  let lastDominant = null;
  const smoothQueue = [];
  let lastTS = performance.now();

  const $ = (s)=>document.querySelector(s);
  const $$ = (s)=>document.querySelectorAll(s);
  const video = $('#video');
  const canvas = $('#overlay');
  const ctx = canvas.getContext('2d');
  const fpsEl = $('#fps');
  const domEl = $('#dominant');
  const modelEl = $('#modelStatus');
  const legend = $('#legend');
  const bookGrid = $('#bookGrid');
  const empty = $('#empty');
  const emoTag = $('#emoTag');

  // ====== HELPERS ======
  function fmt(n){return Math.round(n*100)/100}
  function setButtons({start, stop, pause, resume}){
    $('#btnStart').disabled = !start;
    $('#btnStop').disabled = !stop;
    $('#btnPause').disabled = !pause;
    $('#btnResume').disabled = !resume;
  }
  function drawLegend(expressions){
    legend.innerHTML = '';
    Object.entries(expressions).forEach(([k,v])=>{
      const wrap = document.createElement('div');
      wrap.style.display='grid';
      wrap.style.gridTemplateColumns='110px 1fr';
      wrap.style.alignItems='center';
      wrap.style.gap='8px';
      const label = document.createElement('div');
      label.textContent = `${k}`;
      const bar = document.createElement('div');
      bar.className='bar';
      const fill = document.createElement('div');
      fill.className='fill';
      fill.style.width = `${Math.round(v*100)}%`;
      bar.appendChild(fill);
      wrap.append(label, bar);
      legend.appendChild(wrap);
    })
  }
  function pickDominant(expressions){
    let best = 'neutral'; let score = -1;
    for(const [k,v] of Object.entries(expressions)){
      if(v > score){ score = v; best = k }
    }
    return best;
  }
  function smooth(value){
    smoothQueue.push(value);
    if(smoothQueue.length > SMOOTHING) smoothQueue.shift();
    const counts = {};
    for(const v of smoothQueue) counts[v] = (counts[v]||0)+1;
    return Object.entries(counts).sort((a,b)=>b[1]-a[1])[0][0];
  }
  function renderBooks(emotion){
      const list = BOOKS[emotion] || BOOKS.neutral;
      bookGrid.innerHTML = '';
      list.forEach(({t,a})=>{
        const card = document.createElement('div');
        card.className='book';

        const cover = document.createElement('div');
        cover.className='cover';
        cover.textContent = t.split(' ').slice(0,2).map(s=>s[0]).join('').slice(0,3).toUpperCase();

        const meta = document.createElement('div');
        meta.className='meta';
        const title = document.createElement('div'); title.className='title'; title.textContent=t;
        const author = document.createElement('div'); author.className='author'; author.textContent=a;
        const tag = document.createElement('span'); tag.className='tag'; tag.textContent = emotion;

        // Links
        const linksWrap = document.createElement('div');
        linksWrap.style.marginTop = '4px';

        const buyLink = document.createElement('a');
        buyLink.href = `https://www.google.com/search?q=buy+${encodeURIComponent(t + ' ' + a)}`;
        buyLink.target = '_blank';
        buyLink.textContent = 'Buy';
        buyLink.style.color = '#9cc4ff';
        buyLink.style.marginRight = '10px';

        const freeLink = document.createElement('a');
        freeLink.href = `https://www.google.com/search?q=free+ebook+${encodeURIComponent(t + ' ' + a)}`;
        freeLink.target = '_blank';
        freeLink.textContent = 'Free Library';
        freeLink.style.color = '#9cc4ff';

        linksWrap.append(buyLink, freeLink);

        meta.append(title, author, tag, linksWrap);
        card.append(cover, meta);
        bookGrid.appendChild(card);
      });
      empty.style.display='none';
      emoTag.style.display='inline-block';
      emoTag.textContent = emotion;
  }

  // ====== INIT MODELS ======
  async function loadModels(){
    modelEl.textContent = 'loading…';
    // Load minimal set: detector + landmarks (tiny) + expressions
    await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
    await faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL);
    await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
    modelEl.textContent = 'ready';
  }

  async function start(){
    try{
      setButtons({start:false, stop:true, pause:true, resume:false});
      const backend = $('#selBackend').value;
      if(backend==='wasm') await faceapi.tf.setBackend('wasm');
      else if(backend==='cpu') await faceapi.tf.setBackend('cpu');
      else await faceapi.tf.setBackend('webgl');
      await faceapi.tf.ready();
      await loadModels();
      stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user', width:{ideal:1280}, height:{ideal:720}}, audio:false});
      video.srcObject = stream;
      await video.play();
      running = true; paused = false; lastDominant = null; smoothQueue.length = 0;
      canvas.width = video.videoWidth; canvas.height = video.videoHeight;
      loop();
    } catch(err){
      alert('Camera or model init failed: '+ err.message);
      setButtons({start:true, stop:false, pause:false, resume:false});
    }
  }
  async function stop(){
    running = false; paused = false; setButtons({start:true, stop:false, pause:false, resume:false});
    if(stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; }
    video.srcObject=null; ctx.clearRect(0,0,canvas.width,canvas.height);
    domEl.textContent='—'; fpsEl.textContent='0';
  }
  function pause(){ paused = true; setButtons({start:false, stop:true, pause:false, resume:true}); }
  function resume(){ paused = false; setButtons({start:false, stop:true, pause:true, resume:false}); loop(); }

  async function loop(){
    if(!running || paused) return;
    const now = performance.now();
    const dt = now - lastTS; lastTS = now; fpsEl.textContent = (1000/dt).toFixed(1);
    const options = new faceapi.TinyFaceDetectorOptions({inputSize:320, scoreThreshold:MIN_SCORE});
    const result = await faceapi.detectSingleFace(video, options).withFaceLandmarks(true).withFaceExpressions();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(result){
      const {detection, expressions} = result;
      const dims = faceapi.matchDimensions(canvas, {width:video.videoWidth, height:video.videoHeight});
      const resized = faceapi.resizeResults(result, dims);
      faceapi.draw.drawDetections(canvas, resized);
      faceapi.draw.drawFaceLandmarks(canvas, resized);
      drawLegend(expressions);
      const dominant = smooth(pickDominant(expressions));
      domEl.textContent = dominant;
      if(dominant !== lastDominant){
        lastDominant = dominant;
        renderBooks(dominant);
      }
    }
    setTimeout(()=>requestAnimationFrame(loop), REFRESH_MS);
  }

  // ====== EVENTS ======
  $('#btnStart').addEventListener('click', start);
  $('#btnStop').addEventListener('click', stop);
  $('#btnPause').addEventListener('click', pause);
  $('#btnResume').addEventListener('click', resume);
  $('#selBackend').addEventListener('change', ()=>{
    if(running) stop();
  });

  // Preload models early so user only waits for camera grant
  loadModels().catch(console.error);