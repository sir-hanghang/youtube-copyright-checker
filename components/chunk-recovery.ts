// Run before hydration: even an action that immediately fails counts as work.
export const CHUNK_RELOAD_SCRIPT = `(function(){
  var key="shipsite-chunk-reload:"+location.pathname;
  var interacted=false, failedAsset=null;
  function mark(){ interacted=true; }
  ["click","submit","input","change","paste","drop"].forEach(function(type){
    window.addEventListener(type,mark,true);
  });
  // A missing hydration script must not turn the local check into a navigation.
  window.addEventListener("submit",function(e){
    if(e.target.matches("#checker form")) e.preventDefault();
  },true);

  function notify(){
    var tool=document.querySelector("[data-capability]");
    if(!tool || document.getElementById("chunk-error")) return;
    var alert=document.createElement("p");
    alert.id="chunk-error";
    alert.setAttribute("role","alert");
    alert.textContent="Part of the checker couldn’t load. Your work is still here. ";
    var retry=document.createElement("button");
    retry.type="button";
    retry.className="ycc-more-toggle";
    retry.textContent="Try again";
    retry.onclick=function(){
      if(failedAsset){
        var asset=failedAsset;
        failedAsset=null;
        // Start a new script request even if the original node was removed.
        if(asset.tagName==="SCRIPT"){
          var script=document.createElement("script");
          script.src=asset.src;
          script.type=asset.type;
          asset=script;
        }
        alert.remove();
        document.head.appendChild(asset);
      }else{
        alert.remove();
        tool.querySelector("[data-jtbd-action]").click();
      }
    };
    alert.appendChild(retry);
    tool.querySelector(".capability-actions").after(alert);
  }
  function recover(asset){
    if(!interacted){
      try{
        if(!sessionStorage.getItem(key)){
          sessionStorage.setItem(key,"1");
          location.reload();
          return;
        }
      }catch(e){}
    }
    if(asset) failedAsset=asset;
    if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",notify,{once:true});
    else notify();
  }
  window.addEventListener("error",function(e){
    var t=e.target;
    if(t && (t.tagName==="SCRIPT" || t.tagName==="LINK") &&
       String(t.src||t.href||"").startsWith(location.origin+"/_next/static/")) recover(t.cloneNode(false));
  },true);
  window.addEventListener("unhandledrejection",function(e){
    var r=e.reason;
    if(r && (r.name==="ChunkLoadError" || /ChunkLoadError|Loading chunk .+ failed/.test(String(r.message||r)))) recover();
  });
})();`;
