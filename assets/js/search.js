// Version: 01
//
// Date: 2026-12-29
//
// Author: Pietro Coretto, pcoretto (at) unisa.it
//
// Description: client-side search for the page /search/. The script loads the
//   index /search.json, which Jekyll writes at build time, and lists the posts
//   and pages that contain every typed word, ignoring case and accents.
//   Input: the text typed in #search-input, or the URL parameter q.
//   Output: links in #search-results, a count in #search-status.
//   Usage: /search/?q=clustering
//
// Requirements: none

(function () {
  const input = document.getElementById("search-input");
  const list = document.getElementById("search-results");
  const status = document.getElementById("search-status");
  let index = [];





  function fold(text) {
    // Lower-case a string and drop its accents. Syntax: fold(text).
    // Argument: text, a string. Example: fold("Università") // "universita"
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }





  function decode(text) {
    // Turn HTML entities into characters. Syntax: decode(text).
    // Argument: text, a string. Example: decode("attivit&agrave;")
    return new DOMParser().parseFromString(text, "text/html").body.textContent;
  }





  function search() {
    // List the entries that contain every typed word. Syntax: search().
    // Arguments: none, it reads #search-input. Example: search()
    const words = fold(input.value).split(/\s+/).filter(Boolean);
    list.textContent = "";
    status.textContent = "";
    if (!words.length) { return; }
    const hits = index.filter(e => words.every(w => e.folded.includes(w)));
    hits.forEach(function (e) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = e.url;
      link.textContent = e.title;
      item.append(link, e.date ? " (" + e.date + ")" : "");
      list.append(item);
    });
    status.textContent = hits.length + (hits.length === 1 ? " result" : " results");
  }





  fetch(window.SEARCH_INDEX_URL)
    .then(response => response.json())
    .then(function (data) {
      index = data.map(e => Object.assign(e, {
        folded: fold(decode([e.title, e.tags, e.text].join(" ")))
      }));
      input.value = new URLSearchParams(location.search).get("q") || "";
      input.addEventListener("input", search);
      search();
    })
    .catch(function () { status.textContent = "The search index did not load."; });
}());
