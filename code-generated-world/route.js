const page = new URL('./',location.href);
page.search=location.search;
page.hash=location.hash==='#notes'?'usage':location.hash==='#featured'?'top':location.hash||'library';
location.replace(page);
