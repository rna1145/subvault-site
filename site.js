(() => {
  "use strict";
  const pages = Array.from(document.querySelectorAll("template[lang]"));
  const known = new Map(pages.map(page => [page.lang.toLowerCase(), page]));
  const alias = {en:"en-US",de:"de-DE",fr:"fr-FR",es:"es-ES",ar:"ar-SA",pt:"pt-BR",zh:"zh-Hans","zh-hk":"zh-Hant","zh-mo":"zh-Hant","zh-cn":"zh-Hans","zh-sg":"zh-Hans","zh-hant-tw":"zh-TW","en-hk":"en-GB","en-tw":"en-GB"};
  const choices = [new URL(location.href).searchParams.get("lang"), ...(navigator.languages || [navigator.language]), "en-US"].filter(Boolean);
  function choose(tag) {
    const id = tag.toLowerCase().replaceAll("_", "-");
    if (known.has(id)) return known.get(id);
    const brief=id.split("-")[0];
    if (id.startsWith("zh-hant")) return known.get(id.endsWith("tw") ? "zh-tw" : "zh-hant");
    return known.get((alias[id] || alias[brief] || brief).toLowerCase());
  }
  const preferred = choices.map(choose).find(Boolean);
  const container = document.querySelector("#page");
  document.documentElement.lang = preferred.lang;
  document.documentElement.dir = preferred.lang === "ar-SA" ? "rtl" : "ltr";
  container.replaceChildren(preferred.content.cloneNode(true));
  document.title = preferred.dataset.title;
  document.querySelector('meta[name="description"]').content = preferred.dataset.blurb;
  const picker = document.querySelector("select");
  for (const page of pages) {
    const item = new Option(page.dataset.label, page.lang, false, page === preferred);
    item.lang = page.lang;
    item.dir = "auto";
    picker.add(item);
  }
  picker.addEventListener("change", () => {
    const target = new URL(location.href);
    target.searchParams.set("lang", picker.value);
    location.assign(target);
  });
})();
(() => {
  const btn = document.querySelector(".copy-list");
  const text = document.querySelector("#examples");
  if (!text || !btn) return;
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const month = [next.getFullYear(), String(next.getMonth() + 1).padStart(2,"0")].join("-");
  text.textContent = text.textContent.replace(/\d{4}-\d\d-(?=\d\d\s*$)/gm,month+"-");
  const label = btn.textContent;
  let reset;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text.textContent);
      btn.textContent = btn.dataset.complete;
      clearTimeout(reset);
      reset = setTimeout(() => {btn.textContent = label}, 2600);
    } catch {
      const selected = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(text);
      selected.removeAllRanges();
      selected.addRange(range);
      text.focus();
    }
  });
})();
