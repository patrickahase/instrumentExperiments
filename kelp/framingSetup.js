const introModal = document.getElementById("introModal");
const introClose = document.getElementById("introClose");
const infoModal = document.getElementById("infoModal");
const infoClose = document.getElementById("infoClose");
const infoOpen = document.getElementById("infoOpen");

introClose.addEventListener("click", (e) => {
    introModal.close();
});
introModal.showModal();

infoClose.addEventListener("click", (e) => {
    infoModal.close();
});
infoOpen.addEventListener("click", (e) => {
    infoModal.showModal();
});