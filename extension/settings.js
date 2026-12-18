const select = document.getElementById("theme");
select.value = THEME;
select.addEventListener("change", () => {
  try {
    localStorage.setItem("theme", select.value);
  } catch {}
  document.documentElement.dataset.theme = select.value;
});
