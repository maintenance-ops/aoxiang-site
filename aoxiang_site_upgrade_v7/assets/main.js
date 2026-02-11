/**
 * Aoxiang US Realty (翱翔美国房产)
 * UI helpers:
 * - Language switch (ZH/EN) with localStorage
 * - Active nav highlight
 * - Mobile menu toggle
 * - Footer year
 * - Contact form -> mailto (Maintenance@aoxiangus.com)
 */
(function(){
  const STORAGE_KEY = "aox_lang";
  const defaultLang = "zh";

  // FALLBACK_DICT: for elements that do not have data-zh/data-en
  const FALLBACK_ZH_EN = {
    "首页":"Home",
    "投资":"Investment",
    "案例":"Case Studies",
    "媒体":"Media",
    "简介":"About",
    "咨询":"Contact",
    "登录":"Login",
    "媒体与市场洞察":"Media & Market Insights",
    "服务范围":"Service Area",
    "合作流程":"Our Process",
    "成交案例":"Case Studies",
    "为什么选择我们":"Why Choose Us",
    "开始您的DFW资产布局":"Start Your DFW Allocation",
    "免费投资评估":"Free Investment Assessment",
    "预约线上会议":"Book an Online Meeting",
    "预约咨询":"Schedule a Consultation",
    "获取投资报告":"Get Investment Report"
  };
  const FALLBACK_EN_ZH = Object.fromEntries(Object.entries(FALLBACK_ZH_EN).map(([k,v])=>[v,k]));

  const $  = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  function applyLang(lang){
    document.documentElement.setAttribute("lang", lang);

    // text nodes
    $$("[data-zh][data-en]").forEach(el=>{
      const v = el.dataset[lang];
      if (typeof v !== "undefined") el.textContent = v;
    });

    // placeholders
    $$("[data-ph-zh][data-ph-en]").forEach(el=>{
      const key = "ph" + lang.charAt(0).toUpperCase() + lang.slice(1);
      const v = el.dataset[key];
      if (typeof v !== "undefined") el.setAttribute("placeholder", v);
    });

    // toggle UI
    $$("[data-lang-btn]").forEach(btn=>{
      btn.classList.toggle("active", btn.dataset.langBtn === lang);
    });
  }

  function getLang(){
    return localStorage.getItem(STORAGE_KEY) || defaultLang;
  }
  function setLang(lang){
    localStorage.setItem(STORAGE_KEY, lang);
    applyLang(lang);
  }

  function markActiveNav(){
    const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    $$(".nav-links a, .mobile-panel a").forEach(a=>{
      const href = (a.getAttribute("href") || "").toLowerCase();
      if (!href) return;
      a.classList.toggle("active", href === path);
    });
  }

  function bindLangToggle(){
    $$("[data-lang-btn]").forEach(btn=>{
      btn.addEventListener("click", ()=> setLang(btn.dataset.langBtn));
    });
  }

  function bindMobileMenu(){
    const btn = $("[data-menu-btn]");
    const panel = $("[data-mobile-panel]");
    if(!btn || !panel) return;

    btn.addEventListener("click", ()=>{
      const open = panel.getAttribute("data-open") === "1";
      panel.style.display = open ? "none" : "block";
      panel.setAttribute("data-open", open ? "0" : "1");
      btn.setAttribute("aria-expanded", open ? "false" : "true");
    });

    // close on link click
    $$(".mobile-panel a").forEach(a=>{
      a.addEventListener("click", ()=>{
        panel.style.display = "none";
        panel.setAttribute("data-open","0");
        btn.setAttribute("aria-expanded","false");
      });
    });
  }

  function setFooterYear(){
    const y = new Date().getFullYear();
    $$("[data-year]").forEach(el=> el.textContent = String(y));
  }

  function bindMailtoForm(){
    const form = $("[data-mailto-form]");
    if(!form) return;

    form.addEventListener("submit", (e)=>{
      e.preventDefault();

      const lang = getLang();
      const isEn = lang === "en";

      const fd = new FormData(form);
      const name   = (fd.get("name") || "").toString().trim();
      const contact= (fd.get("contact") || "").toString().trim();
      const budget = (fd.get("budget") || "").toString().trim();
      const type   = (fd.get("type") || "").toString().trim();
      const msg    = (fd.get("message") || "").toString().trim();

      const subject = encodeURIComponent(isEn ? "Website Consultation Request" : "官网预约咨询提交");
      const lines = [
        (isEn ? "Name: " : "姓名：") + name,
        (isEn ? "Email/Phone: " : "联系方式：") + contact,
        (isEn ? "Budget: " : "预算：") + budget,
        (isEn ? "Investment Type: " : "投资类型：") + type,
        (isEn ? "Message: " : "补充说明：") + msg,
        "",
        (isEn ? "Source: aoxiangus.com (static mailto)" : "来源：官网表单（mailto）")
      ].join("\n");

      const body = encodeURIComponent(lines);
      const to = "Maintenance@aoxiangus.com";
      window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    });
  }

  // init
  document.addEventListener("DOMContentLoaded", ()=>{
    applyLang(getLang());
    bindLangToggle();
    bindMobileMenu();
    markActiveNav();
    setFooterYear();
    bindMailtoForm();
  });

    // Fallback: replace exact text for elements missing data attrs
    const dict = (lang === 'en') ? FALLBACK_ZH_EN : FALLBACK_EN_ZH;
    const candidates = document.querySelectorAll('h1,h2,h3,h4,p,a,button,label,span,strong,li');
    candidates.forEach(el=>{
      if (el.hasAttribute('data-zh') && el.hasAttribute('data-en')) return;
      const t = (el.textContent || '').trim();
      if (!t) return;
      if (dict[t]) el.textContent = dict[t];
    });
})();
