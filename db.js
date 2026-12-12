// Supabase 저장소 어댑터: 페이지가 쓰는 db.doc()/db.collection() 방식을 그대로 흉내 냅니다.
(function(){
  const C=window.SUPA||{};
  if(!C.url||!C.key||!window.supabase){window.dbReady=Promise.resolve(null);return}
  const sb=window.supabase.createClient(C.url,C.key),T='docs';
  const rid=()=>crypto.randomUUID().replace(/-/g,'').slice(0,20);
  const E=e=>{const x=new Error(e?.message||String(e));x.code=e?.code;return x};
  const watchers=[];let t;
  const bump=()=>{clearTimeout(t);t=setTimeout(()=>watchers.forEach(f=>f()),150)};
  async function up(path,data){const{error}=await sb.from(T).upsert({path,coll:path.split('/')[0],data,updated_at:new Date().toISOString()});if(error)throw E(error);bump()}
  async function del(path){const{error}=await sb.from(T).delete().eq('path',path);if(error)throw E(error);bump()}
  async function get(path){const{data,error}=await sb.from(T).select('data').eq('path',path).maybeSingle();if(error)throw E(error);return data?.data}
  async function all(c){let out=[],i=0;for(;;){const{data,error}=await sb.from(T).select('path,data').eq('coll',c).order('path').range(i,i+999);if(error)throw E(error);out=out.concat(data);if(data.length<1000)return out;i+=1000}}
  function watch(load,cb,eb){const run=async()=>{try{cb(await load())}catch(e){eb&&eb(e)}};watchers.push(run);run()}
  function doc(path){return{id:path.split('/').pop(),
    set:d=>up(path,d),
    update:async d=>{const cur=await get(path);if(!cur)throw E({message:'문서가 없습니다'});return up(path,{...cur,...d})},
    delete:()=>del(path),
    onSnapshot:(cb,eb)=>watch(()=>get(path),d=>cb({exists:d!=null,data:()=>d,metadata:{fromCache:false}}),eb)}}
  function collection(c){return{doc:id=>doc(c+'/'+(id||rid())),
    onSnapshot:(cb,eb)=>watch(()=>all(c),rows=>cb({docs:rows.map(r=>({id:r.path.slice(c.length+1),data:()=>r.data})),metadata:{fromCache:false}}),eb)}}
  sb.channel('docs-all').on('postgres_changes',{event:'*',schema:'public',table:T},bump).subscribe();
  setInterval(bump,30000);
  window.dbReady=Promise.resolve({doc,collection});
})();
