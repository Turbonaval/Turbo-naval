/* Footer-only color treatment of the original TURBONAVAL logo.
   Keep every colored element of the emblem; remove its white matte and
   sample the original orange bullet for the TURBONAVAL wordmark. */
(() => {
  const logo = document.querySelector('footer .tn-footer-logo img');
  if (!logo) return;
  const render = () => {
    if (!logo.naturalWidth || logo.dataset.footerRendered) return;
    try {
      const canvas = document.createElement('canvas');
      const w = canvas.width = Math.min(832, logo.naturalWidth);
      const h = canvas.height = Math.round(w * logo.naturalHeight / logo.naturalWidth);
      const ctx = canvas.getContext('2d', {willReadFrequently:true});
      ctx.drawImage(logo,0,0,w,h);
      const frame = ctx.getImageData(0,0,w,h), p = frame.data;
      // Color from the solid center of the existing orange bullet.
      const samples = [[],[],[]];
      for (let y=Math.round(h*.868); y<=Math.round(h*.878); y++) {
        for (let x=Math.round(w*.539); x<=Math.round(w*.549); x++) {
          const i=4*(y*w+x);
          if (p[i]>180 && p[i]>p[i+1]+45 && p[i+1]>p[i+2]+20)
            for (let k=0;k<3;k++) samples[k].push(p[i+k]);
        }
      }
      const orange=samples[0].length ? samples.map(s=>s.sort((a,b)=>a-b)[Math.floor(s.length/2)]) : [245,120,22];
      // Find large off-white regions, including the open spaces inside the emblem.
      // Small isolated silver specular highlights stay intact.
      const total=w*h, visited=new Uint8Array(total), matte=new Uint8Array(total), queue=new Int32Array(total);
      const isMatte = n => {
        const i=4*n, lo=Math.min(p[i],p[i+1],p[i+2]), hi=Math.max(p[i],p[i+1],p[i+2]);
        return p[i+3]===0 || (lo>=203 && hi-lo<=30);
      };
      for (let n=0;n<total;n++) {
        if (visited[n] || !isMatte(n)) continue;
        let a=0,b=1; queue[0]=n; visited[n]=1;
        while(a<b) {
          const q=queue[a++], x=q%w;
          const neighbors=[x?q-1:-1,x<w-1?q+1:-1,q>=w?q-w:-1,q+w<total?q+w:-1];
          for(const z of neighbors) if(z>=0 && !visited[z] && isMatte(z)) {visited[z]=1;queue[b++]=z;}
        }
        if(b>150) for(let j=0;j<b;j++) matte[queue[j]]=1;
      }
      const clamp=(x)=>Math.max(0,Math.min(1,x));
      for(let y=0;y<h;y++) for(let x=0;x<w;x++){
        const n=y*w+x,i=n*4,r=p[i],g=p[i+1],b=p[i+2],alpha=p[i+3]/255;
        if(y/h>=.665 && y/h<=.829) {
          // Exact original italic wordmark silhouette, not replacement typography.
          const coverage=clamp((b-r)/112);
          p[i]=orange[0];p[i+1]=orange[1];p[i+2]=orange[2];p[i+3]=Math.round(255*alpha*coverage);
          continue;
        }
        if(matte[n]) {p[i+3]=0;continue;}
        // De-matte pale edge pixels only; retain the original emblem colors.
        const edge=(x>0&&matte[n-1])||(x<w-1&&matte[n+1])||(y>0&&matte[n-w])||(y<h-1&&matte[n+w]);
        if(edge){
          const coverage=clamp((255-Math.min(r,g,b))/132);
          if(coverage<1){
            p[i+3]=Math.round(255*alpha*coverage);
            if(coverage>0) for(let k=0;k<3;k++) p[i+k]=Math.round(Math.max(0,Math.min(255,255+(p[i+k]-255)/coverage)));
          }
        }
      }
      ctx.putImageData(frame,0,0);
      logo.dataset.footerRendered='true';
      logo.src=canvas.toDataURL('image/png');
      logo.closest('.tn-footer-logo').classList.add('tn-logo-ready');
    } catch (error) { console.warn('Footer logo rendering:',error); }
  };
  if (logo.complete) render(); else logo.addEventListener('load',render,{once:true});
})();
