(()=>{const q=new URLSearchParams(location.search);if(location.hash||q.has('intro'))return;
 const dest=new URL('https://linjiandesign.maip.top/studio/');
 for(const k of ['tutorial','case','example','walk','gallery','overlay'])if(q.has(k)&&/^[a-zA-Z0-9_-]{0,64}$/.test(q.get(k)))dest.searchParams.set(k,q.get(k));location.replace(dest.href)})();