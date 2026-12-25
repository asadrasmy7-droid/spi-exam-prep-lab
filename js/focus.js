(()=>{const g=id=>document.getElementById(id),on=e=>e&&getComputedStyle(e).display!=='none';let show=false,was=false;
const upd=()=>{const act=on(g('qz'))||(on(g('mk'))&&on(g('mk-run')))||on(g('sq'))||on(g('fm'));if(!act&&was)show=false;was=act;
document.body.classList.toggle('fcz',act);document.body.classList.toggle('focus',act&&!show);const b=g('fcbtn');if(b)b.textContent=show?'✕ Hide menu':'☰ Menu'};
g('fcbtn').onclick=()=>{show=!show;upd();window.scrollTo(0,0)};
new MutationObserver(upd).observe(document.body,{subtree:true,attributes:true,attributeFilter:['style']});upd()})();
