// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Show the photo placeholder until images/eisen.png exists and loads
const img = document.getElementById("portrait-img");
const box = document.getElementById("portrait");
const showPhoto = () => box.classList.add("has-photo");
const hidePhoto = () => img.remove();

if (img.complete) {
  img.naturalWidth > 0 ? showPhoto() : hidePhoto();
} else {
  img.addEventListener("load", showPhoto);
  img.addEventListener("error", hidePhoto);
}