// Keep app.html available for bookmarks. Include the same dashboard in the landing document.
const fs=require('node:fs');
const app=fs.readFileSync('dist/app.html','utf8').split('<body>')[1].split('</body>')[0];
const start=app.indexOf('<script');
if(start<0)throw Error('No dashboard scripts');
const dashboard=app.slice(0,start).replaceAll('href="./"','href="#discipline"');
const scripts=app.slice(start).replaceAll('<script src=', '<script defer src=');
const html=fs.readFileSync('landing.html','utf8')
 .replace('href="ink.css"','href="ink.css" id="inkStyle"><link rel="stylesheet" href="style.css" id="appStyle" media="not all"')
 .replace('</head>',scripts+'<script defer src="route.js"></script></head>')
 .replace('<body>','<body><div id="landing">')
 .replace('</body>',()=>'</div><div id="dashboard" hidden>'+dashboard+'</div></body>');
fs.writeFileSync('dist/index.html',html);
// Fresh entry point, outside the old service worker's precache list.
fs.writeFileSync('dist/dashboard.html',fs.readFileSync('dist/app.html','utf8').replace('src="studio.js"','src="startup.js"'));
fs.copyFileSync('dist/studio.js','dist/startup.js');
