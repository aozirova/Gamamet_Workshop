(function(){
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
  const storage = {
    get(key, fallback=null){
      try{ return JSON.parse(localStorage.getItem(key)) ?? fallback; }catch(e){ return fallback; }
    },
    set(key, val){
      try{ localStorage.setItem(key, JSON.stringify(val)); }catch(e){}
    }
  };

  // CART (mock)
  function getCart(){ return storage.get("lt_cart", {items:[]}); }
  function setCart(cart){ storage.set("lt_cart", cart); updateCartBadge(); }

  function addToCart(plan){
    const cart = getCart();
    cart.items = [{plan, qty:1}]; // subscription: max one
    setCart(cart);
    const live = $("#cartLive");
    if(live){ live.textContent = "Plan hinzugefügt: " + plan; }
  }

  function clearCart(){ setCart({items:[]}); }

  function updateCartBadge(){
    const cart = getCart();
    const count = cart.items.reduce((a,i)=>a+(i.qty||0),0);
    $$("#cartCount").forEach(el => el.textContent = String(count));
  }

  // Hook buttons
  $$(".js-add").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const plan = btn.getAttribute("data-plan") || "Abo";
      addToCart(plan);
    });
  });

  $$(".js-clear-cart").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      clearCart();
      const live = $("#cartLive");
      if(live){ live.textContent = "Warenkorb geleert."; }
    });
  });

  // Cookie banner (mock consent)
  const consent = storage.get("lt_cookie_consent", null);
  const banner = $("#cookieBanner");
  if(banner){
    if(consent){ banner.hidden = true; }
    const accept = $("#cookieAccept");
    const reject = $("#cookieReject");
    const customize = $("#cookieCustomize");
    const details = $("#cookieDetails");

    function setConsent(val){
      storage.set("lt_cookie_consent", val);
      banner.hidden = true;
    }
    if(accept) accept.addEventListener("click", ()=>setConsent({analytics:true, marketing:false, ts:Date.now()}));
    if(reject) reject.addEventListener("click", ()=>setConsent({analytics:false, marketing:false, ts:Date.now()}));
    if(customize && details){
      customize.addEventListener("click", ()=>{
        const hidden = details.hasAttribute("hidden");
        if(hidden) details.removeAttribute("hidden"); else details.setAttribute("hidden","hidden");
        customize.setAttribute("aria-expanded", hidden ? "true":"false");
      });
    }
  }

  // Simple accessible client-side validation (mock)
  $$("form[data-validate]").forEach(form=>{
    form.addEventListener("submit", (e)=>{
      const required = $$("[data-required='true']", form);
      let firstInvalid = null;
      required.forEach(field=>{
        const msg = $("#" + field.id + "-err");
        const ok = field.value.trim().length > 0;
        field.setAttribute("aria-invalid", ok ? "false" : "true");
        if(msg) msg.textContent = ok ? "" : "Bitte dieses Feld ausfüllen.";
        if(!ok && !firstInvalid) firstInvalid = field;
      });
      if(firstInvalid){
        e.preventDefault();
        firstInvalid.focus();
        const topMsg = $("#formTopError");
        if(topMsg){
          topMsg.hidden = false;
          topMsg.textContent = "Bitte prüfen Sie die markierten Felder.";
        }
      }else{
        // Mock success
        e.preventDefault();
        const okBox = $("#formSuccess");
        if(okBox){
          okBox.hidden = false;
          okBox.textContent = "Danke! (Mock) – Ihre Anfrage wurde gespeichert.";
          okBox.scrollIntoView({behavior:"smooth", block:"nearest"});
        }
        form.reset();
      }
    });
  });

  // On load
  updateCartBadge();
})();
