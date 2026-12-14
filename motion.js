/* Motion layer: uses existing card DOM, no alternate renderer. */
const DeckMotion=(()=>{
const enabled=()=>s.settings.anim&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const sync=()=>document.body.classList.toggle('motion-on',enabled());
const play=(el,frames,ms)=>{if(!el||!enabled()||!el.animate)return Promise.resolve();return el.animate(frames,{duration:ms,easing:'ease-out'}).finished.catch(()=>{});};
function burst(root,n){if(!enabled())return;for(let i=0;i<n;i++){let p=document.createElement('i');p.className='motion-pixel';p.style.background=['#F3D16E','#B8D0B3','#C66B6B','#65CCE3'][i%4];root.append(p);let a=i*2.39996,r=60+i%9*13;play(p,[{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.round(Math.cos(a)*r/3)*3}px,${Math.round(Math.sin(a)*r/3)*3}px)`,opacity:0}],700+i%5*60).then(()=>p.remove());}}
async function flip(root,front,n){if(!enabled())return;const back=root.querySelector('.mission');if(!back)return;const next=root.querySelector('#close');if(next)next.disabled=true;root.classList.add('reward-running');back.replaceWith(front);await play(front,[{transform:'perspective(700px) rotateY(0)'},{transform:'perspective(700px) rotateY(90deg)'}],475);if(!front.isConnected)return;front.replaceWith(back);burst(root,n);await play(back,[{transform:'perspective(700px) rotateY(-90deg)'},{transform:'perspective(700px) rotateY(0)'}],475);root.classList.remove('reward-running');if(next)next.disabled=false;}
return {enabled,sync,play,burst,flip};})();
