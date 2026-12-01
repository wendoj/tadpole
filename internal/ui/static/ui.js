document.addEventListener("keydown", (event) => {
  const search = document.getElementById("q");
  const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement;
  if (event.key === "/" && search && !typing) {
    event.preventDefault();
    search.focus();
  }
});
