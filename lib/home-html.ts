import type { Showcase } from "./showcase";

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

// Real links, so search engines and "open in new tab" still reach the project pages.
const card = (p: Showcase) => `<a class="card" href="/projects/${esc(p.s)}" data-s="${esc(p.s)}">
  <span class="pic">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy" width="640" height="427" style="object-position:${p.pos}">` : ""}${p.try ? '<span class="tryb">Try it</span>' : ""}<span class="go">Open project</span></span>
  <span class="txt"><h3>${esc(p.t)}</h3><span class="tg">${esc(p.tag)}</span><span class="meta"><span>${esc(p.tech.slice(0, 3).join(", "))}</span><em>${esc(p.st ?? p.c)}</em></span></span></a>`;

// The home page is plain HTML brought to life by the scripts in public/home.
export function homeHtml(projects: Showcase[]) {
  const count = (category: string) => projects.filter((p) => p.c === category).length;
  return `<div id="glow" aria-hidden="true"></div>

<header id="nav">
  <nav aria-label="Main">
    <a class="logo" href="#top"><span class="grad">Filemon</span> Matthew</a>
    <div class="links">
      <i id="pill" aria-hidden="true"></i>
      <a href="#projects">Projects</a><a href="#about">About</a><a href="#contact">Contact</a>
    </div>
    <button id="kbtn" aria-label="Quick search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><kbd>Ctrl K</kbd></button>
    <a class="hire" href="#contact" data-track="hire_me">Hire me</a>
  </nav>
</header>

<main>
<section id="top" class="hero">
  <div class="gridbg" aria-hidden="true"></div>
  <div class="gridbg lit" aria-hidden="true"></div>
  <canvas id="rip" aria-hidden="true"></canvas>
  <div class="wrap two">
    <div class="intro">
      <p class="open"><i></i>Open to internships, BINUS @Bandung University</p>
      <h1>I build <span id="word" class="grad">AI models</span> that help people.</h1>
      <p class="lead">Computer Science student in Bandung. From waste-sorting bins to games you can play in the browser, I turn everyday problems into things people use.</p>
      <div class="row">
        <a class="btn main" href="#projects">Explore projects
          <svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></a>
        <a class="btn" data-track="github_hero" href="https://github.com/filemonmatthew-hub" target="_blank" rel="noreferrer"><svg class="fill" viewBox="0 0 24 24"><use href="#gh"/></svg>GitHub</a>
        <a class="btn" data-track="linkedin_hero" href="https://www.linkedin.com/in/filemon-matthew-64734a329/" target="_blank" rel="noreferrer"><svg class="fill" viewBox="0 0 24 24"><use href="#li"/></svg>LinkedIn</a>
      </div>
    </div>

    <div class="demo" id="demo">
      <div class="tabs" role="tablist" aria-label="Try what I build">
        <button role="tab" id="t-ai" aria-controls="p-ai" data-w="AI models" aria-selected="true">AI model</button>
        <button role="tab" id="t-game" aria-controls="p-game" data-w="games" aria-selected="false" tabindex="-1">Game</button>
        <button role="tab" id="t-app" aria-controls="p-app" data-w="mobile apps" aria-selected="false" tabindex="-1">Mobile app</button>
        <button role="tab" id="t-iot" aria-controls="p-iot" data-w="IoT devices" aria-selected="false" tabindex="-1">IoT device</button>
      </div>
      <div class="panels">

        <div class="panel on" role="tabpanel" id="p-ai" aria-labelledby="t-ai">
          <p class="ask">Draw a box around the bottle and see how sure the classifier gets.</p>
          <div class="photo" id="photo">
            <img src="/home/bottle.webp" alt="A crushed plastic bottle on a white background" draggable="false">
            <div id="box"><span id="boxl">Plastic 92%</span></div>
          </div>
          <div id="bars"></div>
          <div class="foot"><small>Illustrative numbers, not a measured result.</small><button class="mini" id="auto">Auto detect</button></div>
        </div>

        <div class="panel" role="tabpanel" id="p-game" aria-labelledby="t-game">
          <p class="ask">Survive 40 seconds. You steer, the robot shoots.</p>
          <div class="arena" id="arena">
            <canvas id="gcv" tabindex="-1" aria-label="Last Sorter mini game. Move with the mouse, a finger, WASD or the arrow keys."></canvas>
            <div class="hud"><span>Defeated <b id="score">0</b></span><b id="left">40s</b><span>Best <b id="best">0</b></span></div>
            <div class="time"><i id="hp"></i></div>
            <div id="pick" hidden></div>
            <div id="over"><strong id="overt">Last Sorter</strong><p id="overp">Move the robot. It shoots by itself.</p><button class="btn main" id="play">Start game</button></div>
          </div>
          <div class="foot"><small>Real art and enemies from Last Sorter.</small><button class="mini" data-open="last-sorter">See the full game</button></div>
        </div>

        <div class="panel" role="tabpanel" id="p-app" aria-labelledby="t-app">
          <p class="ask">Is this message a scam? Pick one or write your own.</p>
          <div class="chips" id="samples"></div>
          <label class="sr" for="msg">Message to check</label>
          <textarea id="msg" rows="4" maxlength="300"></textarea>
          <div id="verdict" aria-live="polite"></div>
          <div class="foot"><small>Simplified rules. Nothing you type is sent.</small><button class="mini" data-open="verity">See Verity</button></div>
        </div>

        <div class="panel" role="tabpanel" id="p-iot" aria-labelledby="t-iot">
          <p class="ask">Warm up the room until the fan switches itself on.</p>
          <div class="fanbox">
            <svg id="fan" viewBox="0 0 200 200" aria-hidden="true">
              <circle cx="100" cy="100" r="94" class="ring"/>
              <g id="blades"><g id="bl"></g><circle cx="100" cy="100" r="17" class="hub"/></g>
              <circle cx="100" cy="100" r="62" class="wire"/><circle cx="100" cy="100" r="80" class="wire"/>
            </svg>
            <div class="lcd" id="lcd" aria-live="polite"></div>
          </div>
          <label class="sl" for="temp"><span>Room temperature</span><b id="tv">24°C</b></label>
          <input type="range" id="temp" min="16" max="40" value="24">
          <label class="sl" for="thr"><span>Switch on at</span><b id="hv">28°C</b></label>
          <input type="range" id="thr" min="20" max="36" value="28">
          <div class="foot"><small>A simulation of my Arduino fan.</small><button class="mini" data-open="smart-fan-iot-arduino">See the build</button></div>
        </div>
      </div>
    </div>
  </div>

  <div class="wrap stats">
    <button data-cat="All"><b class="grad" data-n="${projects.length}">${projects.length}</b><span>projects built</span></button>
    <button data-cat="Games"><b class="grad" data-n="${count("Games")}">${count("Games")}</b><span>games with online leaderboards</span></button>
    <button data-cat="AI / ML"><b class="grad" data-n="${count("AI / ML")}">${count("AI / ML")}</b><span>AI and machine learning projects</span></button>
    <button data-go="about"><b class="grad long">Computer Science</b><span>BINUS Bandung</span></button>
  </div>
</section>

<section class="skills" aria-label="Skills. Choose one to see the projects that use it."><div id="marq"></div></section>

<section id="projects" class="wrap sec">
  <h2>Things I've built</h2>
  <div class="tools">
    <div class="cats" id="cats" role="group" aria-label="Filter by category"></div>
    <label class="find"><span class="sr">Search projects or tech</span>
      <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
      <input id="q" type="search" placeholder="Search projects"></label>
    <button class="btn" id="luck">Surprise me</button>
  </div>
  <p id="note" aria-live="polite"></p>
  <div class="cards" id="cards">${projects.map(card).join("")}<p class="none" hidden>No projects match. Try another word or show them all.</p></div>
</section>

<section id="skills" class="wrap sec mapsec">
  <h2>How it all connects</h2>
  <p class="lead">Every line links a project to a skill it uses. Drag the circles around, or click one to open it.</p>
  <div id="legend"></div>
  <div id="map"><canvas id="net" aria-hidden="true"></canvas></div>
  <p id="cap" aria-live="polite">Point at a project or a skill to see what connects.</p>
</section>

<section id="about" class="wrap sec">
  <h2>Technology that creates <span class="grad">meaningful value</span>.</h2>
  <p class="lead">I'm a Computer Science student at BINUS @Bandung University. I like projects that start from a real problem, such as sorting waste, spotting scams or splitting a bill, and end in something you can open and use. I work across AI and machine learning, IoT, mobile and web, and I ship games for fun along the way.</p>
  <div class="focus" id="focus"></div>
</section>

<section id="contact" class="wrap">
  <div class="cta">
    <h2>Let's build something <span class="grad">useful</span> together.</h2>
    <p class="lead">I'm looking for an internship where I can learn fast, ship real work and contribute to technology that helps people.</p>
    <div class="write">
      <p id="why">Hi Filemon, I'm writing about</p>
      <div class="chips" id="topics" role="group" aria-labelledby="why"></div>
      <p id="mail"></p>
    </div>
    <div class="row">
      <a class="btn white" id="send" data-track="email_footer" target="_blank" rel="noreferrer">Write in Gmail</a>
      <button class="btn" id="copy" data-track="copy_email">Copy filemonmatthew@gmail.com</button>
      <a class="btn" data-track="linkedin_footer" href="https://www.linkedin.com/in/filemon-matthew-64734a329/" target="_blank" rel="noreferrer"><svg class="fill" viewBox="0 0 24 24"><use href="#li"/></svg>LinkedIn</a>
      <a class="btn" data-track="github_footer" href="https://github.com/filemonmatthew-hub" target="_blank" rel="noreferrer"><svg class="fill" viewBox="0 0 24 24"><use href="#gh"/></svg>GitHub</a>
    </div>
  </div>
  <p class="end">© ${new Date().getFullYear()} Filemon Matthew, BINUS @Bandung University</p>
</section>
</main>

<div id="qbox" hidden><b>Things to try here</b><div id="ql"></div><button id="qreset">Start over</button></div>
<div id="toast" role="status"></div>
<audio id="song" src="/audio/warm-spot.mp3" loop preload="none"></audio>
<div class="dock"><button id="quest" aria-expanded="false" aria-controls="qbox"><i aria-hidden="true"></i><span>Missions</span> <b id="qn">0/8</b></button>
<button id="snd" aria-pressed="false"><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span id="sndt">Sound off</span></button></div>

<dialog id="dlg" aria-labelledby="dt">
  <div class="dtop"><span id="dpos"></span>
    <button id="prev" aria-label="Previous project"><svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6"/></svg></button>
    <button id="next" aria-label="Next project"><svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6"/></svg></button>
    <button id="shut" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <div class="dbody" id="dbody"></div>
</dialog>

<dialog id="pal" aria-label="Quick search">
  <input id="pq" role="combobox" aria-expanded="true" aria-controls="pl" placeholder="Find a project, skill or page" autocomplete="off">
  <ul id="pl" role="listbox"></ul>
</dialog>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <path id="gh" d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/>
  <path id="li" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/>
</svg>
<script type="application/json" id="data">${JSON.stringify(projects).replace(/</g, "\\u003c")}</script>`;
}
