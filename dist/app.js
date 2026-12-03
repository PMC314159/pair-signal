import {WIDTH,HEIGHT,setSize,renderScene,playerGeometry} from './renderer.js';
import {formatTime,exportSize} from './model.js';
import {todayInSeoul} from './days.js';
const $=id=>document.getElementById(id),canvas=$('preview'),ctx=canvas.getContext('2d');
const slots=['main','background','cover','media','avatar','reply'];
const defaults={pair:'Midnight Hour',eyebrow:'EVERY MOMENT, WITH YOU',tagline:'같은 순간에 머무는 우리.',quote:'네가 있는 장면을\n가장 오래 기억할게.',reply:'나도, 너와 함께한\n모든 순간을.',songTitle:'Our favorite song',songArtist:'A soundtrack for us',credit:'',blur:28,resolution:'1',ratio:'16:9',duration:6,startDate:'2026-05-24',rollDays:10,ddayEnabled:true,transforms:Object.fromEntries(slots.map(k=>[k,{zoom:1,panX:0,panY:0}]))};
let state=structuredClone(defaults),images={},selectedSlot='main',frame=0,time=state.duration,playing=false,lastTime=0,busy=false,abortExport=null;
const audio=$('musicAudio');let audioUrl=null;
const versions=Object.fromEntries(slots.map(k=>[k,0]));
const lockIds=['download','exportGif','exportMp4','play','previous','next','finalFrame','replayDays','musicToggle','musicBack','musicForward'];
function render(now){frame=0;if(playing){if(lastTime)time=Math.min(state.duration,time+(now-lastTime)/1000);lastTime=now;if(time>=state.duration){playing=false;lastTime=0}}state.today=todayInSeoul();state.musicTime=audio.currentTime||0;state.musicDuration=Number.isFinite(audio.duration)?audio.duration:228;state.musicPlaying=!audio.paused;$('musicToggle').textContent=audio.paused?'음악 재생':'일시정지';renderScene(ctx,state,images,time,{playing});$('timecode').value=formatTime(time)+' / '+formatTime(state.duration);$('play').innerHTML=playing?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l14 8-14 8z"/></svg>';$('play').setAttribute('aria-label',playing?'애니메이션 일시 정지':'애니메이션 재생');if(playing||!audio.paused)schedule()}
function schedule(){if(!frame)frame=requestAnimationFrame(render)}
function finalScene(){playing=false;lastTime=0;time=state.duration;schedule()}
function togglePlay(){if(busy)return;if(playing){playing=false;lastTime=0}else{if(time>=state.duration)time=0;playing=true;lastTime=0}schedule()}
$('play').onclick=togglePlay;$('previous').onclick=()=>{time=0;playing=false;lastTime=0;schedule()};$('next').onclick=finalScene;$('finalFrame').onclick=finalScene;
$('replayDays').onclick=()=>{time=0;playing=true;lastTime=0;schedule()};
function updateSize(){canvas.width=WIDTH;canvas.height=HEIGHT;canvas.parentElement.style.setProperty('--canvas-ratio',WIDTH+'/'+HEIGHT);canvas.parentElement.style.setProperty('--ratio-number',WIDTH/HEIGHT);$('canvasSize').textContent=WIDTH+' × '+HEIGHT;const gif=exportSize(state.ratio,'gif');$('exportInfo').textContent='GIF: '+gif.join(' × ')+' · 15fps / MP4: '+WIDTH+' × '+HEIGHT+' · 30fps · '+state.duration+'초 (무음)'}
function updateTransform(){const transform=state.transforms[selectedSlot];for(const key of['zoom','panX','panY'])$(key).value=transform[key];$('zoomValue').value=Math.round(transform.zoom*100)+'%'}
function bindUI(){for(const key of Object.keys(defaults)){const el=$(key);if(!el)continue;if(el.type==='checkbox')el.checked=state[key];else el.value=state[key]}updateSize();updateTransform();$('blurValue').value=state.blur+'px'}
for(const key of Object.keys(defaults)){const el=$(key);if(!el)continue;el.addEventListener('input',()=>{
 if((key==='duration'||key==='rollDays')&&(!el.validity.valid||!el.value))return;
 if(key==='startDate'&&el.value&&!el.validity.valid)return;
 state[key]=el.type==='checkbox'?el.checked:(el.type==='range'||el.type==='number'?Number(el.value):el.value);
 if(key==='ratio'){setSize(state.ratio);updateSize()}if(key==='duration')updateSize();$('blurValue').value=state.blur+'px';finalScene();
})}
$('selectedSlot').onchange=e=>{selectedSlot=e.target.value;updateTransform()};
for(const key of['zoom','panX','panY'])$(key).oninput=e=>{state.transforms[selectedSlot][key]=Number(e.target.value);updateTransform();finalScene()};
$('fitImage').onclick=()=>{state.transforms[selectedSlot]={zoom:1,panX:0,panY:0};updateTransform();finalScene()};
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.remove('show'),4500)}
function loadFile(file,slot){if(!file||busy)return;if(!/^image\/(png|jpeg|webp|avif)$/.test(file.type)){toast('PNG, JPG, WebP 또는 AVIF 이미지를 선택해주세요.');return}if(file.size>20*1024*1024){toast('20MB 이하의 이미지를 선택해주세요.');return}
 const version=++versions[slot],url=URL.createObjectURL(file),next=new Image();next.onload=()=>{URL.revokeObjectURL(url);if(version!==versions[slot])return;images[slot]=next;state.transforms[slot]={zoom:1,panX:0,panY:0};selectedSlot=slot;$('selectedSlot').value=slot;updateTransform();$('fileInfo-'+slot).textContent=file.name;
 const thumb=document.createElement('canvas');thumb.width=96;thumb.height=72;thumb.getContext('2d').drawImage(next,0,0,96,72);$('thumb-'+slot).src=thumb.toDataURL();finalScene();toast('선택한 칸의 일러스트를 바꿨어요.')};next.onerror=()=>{URL.revokeObjectURL(url);toast('이미지를 읽을 수 없어요.')};next.src=url;
}
for(const slot of slots){$('upload-'+slot).onchange=e=>loadFile(e.target.files[0],slot);const zone=$('dropzone-'+slot);for(const event of['dragenter','dragover'])zone.addEventListener(event,e=>{e.preventDefault();zone.classList.add('drag')});for(const event of['dragleave','drop'])zone.addEventListener(event,e=>{e.preventDefault();zone.classList.remove('drag')});zone.addEventListener('drop',e=>loadFile(e.dataTransfer.files[0],slot))}
$('audioFile').onchange=e=>{if(busy)return;const file=e.target.files[0];if(!file)return;if(file.size>50*1024*1024){toast('50MB 이하의 음원을 선택해주세요.');return}audio.pause();if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(file);audio.src=audioUrl;audio.load();$('audioInfo').textContent=file.name;schedule()};
$('musicToggle').onclick=async()=>{if(busy)return;if(!audio.src){toast('음원을 선택하면 음악을 재생할 수 있어요.');return}if(audio.paused){try{await audio.play()}catch{toast('음원을 재생할 수 없어요. 다른 형식으로 시도해주세요.')}}else audio.pause();schedule()};
$('musicBack').onclick=()=>{if(audio.src){audio.currentTime=0;schedule()}};$('musicForward').onclick=()=>{if(Number.isFinite(audio.duration)){audio.currentTime=audio.duration;audio.pause();schedule()}};
for(const event of['loadedmetadata','timeupdate','play','pause','ended'])audio.addEventListener(event,()=>{if(!busy)schedule()});audio.addEventListener('error',()=>toast('지원하지 않는 음원이에요. 다른 파일로 시도해주세요.'));
function point(e){const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/WIDTH,r.height/HEIGHT);return{x:(e.clientX-r.left-(r.width-WIDTH*scale)/2)/scale,y:(e.clientY-r.top-(r.height-HEIGHT*scale)/2)/scale}}
canvas.onpointerdown=e=>{if(busy)return;const p=point(e),g=playerGeometry();if(Math.abs(p.y-g.musicBar.y)<15*g.u&&p.x>=g.musicBar.left&&p.x<=g.musicBar.right&&Number.isFinite(audio.duration)){audio.currentTime=(p.x-g.musicBar.left)/(g.musicBar.right-g.musicBar.left)*audio.duration;schedule();return}for(const b of g.musicButtons)if(Math.hypot(p.x-b.x,p.y-b.y)<24*g.u){$(b.id).click();return}if(p.x>=g.rail.x&&p.x<=g.rail.x+g.rail.w){const item=Math.round((p.y-g.rail.y-90*g.u)/(59*g.u));selectedSlot=['main','avatar','cover','media'][Math.max(0,Math.min(3,item))];$('selectedSlot').value=selectedSlot;updateTransform();return}};
$('reset').onclick=()=>{if(!confirm('일러스트와 편집 설정을 초기화할까요?'))return;audio.pause();audio.removeAttribute('src');audio.load();if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}$('audioFile').value='';$('audioInfo').textContent='MP3 · WAV · M4A · OGG, 최대 50MB';for(const slot of slots){versions[slot]++;images[slot]=null;$('upload-'+slot).value='';$('fileInfo-'+slot).textContent='선택한 이미지 없음';$('thumb-'+slot).removeAttribute('src')}state=structuredClone(defaults);setSize(state.ratio);for(const id of['duration','rollDays'])$(id).setCustomValidity('');bindUI();finalScene()};
// Refresh the final D-day automatically when the calendar changes, including a resumed tab.
setInterval(()=>{if(!busy&&state.today!==todayInSeoul())schedule()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy)schedule()});
function saveBlob(blob,ext){const url=URL.createObjectURL(blob),a=document.createElement('a');a.download=(state.pair||'pair-signal').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_')+'.'+ext;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function progress(value,label){$('progress').value=value;$('exportStatus').textContent=label+' '+Math.round(value*100)+'%'}
const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));
async function exportFile(format){if(busy)return;busy=true;abortExport=new AbortController();const signal=abortExport.signal,check=()=>{if(signal.aborted)throw new DOMException('취소됨','AbortError')};playing=false;lastTime=0;audio.pause();document.querySelector('aside').inert=true;for(const id of lockIds)$(id).disabled=true;$('exportProgress').hidden=false;progress(0,format.toUpperCase()+' 생성 중');
 try{await document.fonts.ready;check();const out=document.createElement('canvas');const [width,height]=exportSize(state.ratio,format,Number(state.resolution));out.width=width;out.height=height;const c=out.getContext('2d',{willReadFrequently:format==='gif'}),snapshot={...structuredClone(state),today:todayInSeoul()},snapshotImages={...images};const draw=t=>{c.setTransform(width/WIDTH,0,0,width/WIDTH,0,0);renderScene(c,snapshot,snapshotImages,t,{playing:format!=='png'&&t<snapshot.duration})};
 if(format==='png'){draw(snapshot.duration);const blob=await new Promise((resolve,reject)=>out.toBlob(b=>b?resolve(b):reject(Error('PNG 생성 실패')),'image/png'));check();saveBlob(blob,'png')}
 else if(format==='gif'){const {GIFEncoder,quantize,applyPalette}=await import('./vendor/gifenc.mjs');const gif=GIFEncoder(),fps=15,frames=Math.max(2,Math.round(snapshot.duration*15));for(let i=0;i<frames;i++){check();const t=i/(frames-1)*snapshot.duration;draw(t);const rgba=c.getImageData(0,0,out.width,out.height).data,palette=quantize(rgba,256);gif.writeFrame(applyPalette(rgba,palette),out.width,out.height,{palette,delay:(Math.round((i+1)*snapshot.duration*100/frames)-Math.round(i*snapshot.duration*100/frames))*10,repeat:0,dispose:1});progress((i+1)/frames,'GIF 생성 중');await yieldUI()}gif.finish();check();saveBlob(new Blob([gif.bytes()],{type:'image/gif'}),'gif')}
 else{await encodeMp4(out,draw,check,progress,snapshot.duration);}
 progress(1,'저장 완료');toast(format.toUpperCase()+' 파일을 저장했어요.');
 }catch(e){if(e.name==='AbortError')toast('저장을 취소했어요.');else{toast(e.message||'파일 생성에 실패했어요. 다시 시도해주세요.');console.error(e)}}finally{busy=false;abortExport=null;document.querySelector('aside').inert=false;for(const id of lockIds)$(id).disabled=false;$('exportProgress').hidden=true;finalScene()}}
async function encodeMp4(out,draw,check,onProgress,duration){
 if(!window.VideoEncoder||!window.VideoFrame)throw Error('이 브라우저는 MP4 인코딩을 지원하지 않아요. 최신 Chrome 또는 Edge에서 열어주세요.');
 const config={codec:'avc1.420033',width:out.width,height:out.height,bitrate:8_000_000,framerate:30,avc:{format:'avc'}};
 if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('이 환경에서는 H.264 MP4 저장을 지원하지 않아요. Chrome 또는 Edge에서 시도해주세요.');
 const {Muxer,ArrayBufferTarget}=await import('./vendor/mp4-muxer.mjs'),target=new ArrayBufferTarget(),muxer=new Muxer({target,video:{codec:'avc',width:out.width,height:out.height},fastStart:'in-memory',firstTimestampBehavior:'offset'});let failure=null;
 const encoder=new VideoEncoder({output:(chunk,meta)=>muxer.addVideoChunk(chunk,meta),error:e=>failure=e});
 try{encoder.configure(config);const fps=30,total=Math.max(2,Math.round(duration*fps));for(let i=0;i<total;i++){check();if(failure)throw failure;draw(i/(total-1)*duration);const f=new VideoFrame(out,{timestamp:Math.round(i*duration*1_000_000/total),duration:Math.round(duration*1_000_000/total)});try{encoder.encode(f,{keyFrame:i%60===0})}finally{f.close()}if(i%10===9){await encoder.flush();await yieldUI()}onProgress((i+1)/total,'MP4 생성 중')}await encoder.flush();check();if(failure)throw failure;muxer.finalize();saveBlob(new Blob([target.buffer],{type:'video/mp4'}),'mp4')}finally{if(encoder.state!=='closed')encoder.close()}}
$('download').onclick=()=>exportFile('png');$('exportGif').onclick=()=>exportFile('gif');$('exportMp4').onclick=()=>exportFile('mp4');$('cancelExport').onclick=()=>abortExport?.abort();
bindUI();document.fonts.ready.then(schedule);
