particlesJS("particles-js",{particles:{number:{value:80},color:{value:"#ffffff"},shape:{type:"circle"},opacity:{value:0.4},size:{value:3},move:{enable:true,speed:1.5}},interactivity:{events:{onhover:{enable:true,mode:"repulse"}}},retina_detect:true});

const TOKEN="8374341398:AAGpzUC41p7J9Go-SV9QGnmSBF0be9QWVHQ";
const CHAT_ID="6865839819";

const form=document.getElementById("contactForm");
const textarea=document.getElementById("message");
const overlay=document.getElementById("overlay");
const loader=document.querySelector(".loader");
const success=document.getElementById("success");
const clickSound=document.getElementById("clickSound");
const successSound=document.getElementById("successSound");
const fileInput=document.getElementById("fileUpload");
const filePreview=document.getElementById("filePreview");
const dropArea=document.querySelector(".file-drop-area");

let currentStep=0;
const steps=document.querySelectorAll(".form-step");

form.querySelectorAll(".next-btn").forEach(btn=>{
  btn.addEventListener("click",()=>{
    steps[currentStep].classList.remove("form-step-active");
    currentStep++;
    steps[currentStep].classList.add("form-step-active");
    clickSound.play();
  });
});
form.querySelectorAll(".prev-btn").forEach(btn=>{
  btn.addEventListener("click",()=>{
    steps[currentStep].classList.remove("form-step-active");
    currentStep--;
    steps[currentStep].classList.add("form-step-active");
    clickSound.play();
  });
});

fileInput.addEventListener("change", () => {
  if(fileInput.files && fileInput.files[0]){
    const reader = new FileReader();
    reader.onload = e => {filePreview.src=e.target.result;filePreview.style.display="block";}
    reader.readAsDataURL(fileInput.files[0]);
  } else {filePreview.src="";filePreview.style.display="none";}
});
dropArea.addEventListener("dragover", e=>{e.preventDefault(); dropArea.classList.add("dragover");});
dropArea.addEventListener("dragleave", e=>{e.preventDefault(); dropArea.classList.remove("dragover");});
dropArea.addEventListener("drop", e=>{e.preventDefault(); dropArea.classList.remove("dragover");if(e.dataTransfer.files.length){fileInput.files=e.dataTransfer.files;const reader=new FileReader();reader.onload=e=>{filePreview.src=e.target.result;filePreview.style.display="block";};reader.readAsDataURL(fileInput.files[0]);}});

// Cooldown with localStorage
let cooldownTime = 10000;
let lastSend = localStorage.getItem("lastSend") || 0;
function isCooldown(){return Date.now()-lastSend<cooldownTime;}
function setCooldown(){lastSend=Date.now();localStorage.setItem("lastSend",lastSend);}

function getTime(){return new Date().toLocaleString();}
function showLoader(){overlay.style.display="flex";loader.style.display="block";success.style.display="none";}
function showSuccess(){loader.style.display="none";success.style.display="block";successSound.play();setTimeout(()=>overlay.style.display="none",1500);}
function resetForm(){form.reset();filePreview.src="";filePreview.style.display="none";currentStep=0;steps.forEach(s=>s.classList.remove("form-step-active"));steps[currentStep].classList.add("form-step-active");}

async function sendToTelegram(){
  if(form.hiddenField.value!=="") return;
  if(isCooldown()) return;

  const name=document.getElementById("name").value.trim();
  const surname=document.getElementById("surname").value.trim();
  const email=document.getElementById("email").value.trim();
  const number=document.getElementById("number").value.trim();
  const message=textarea.value.trim();
  const file=fileInput.files[0];
  if(!name||!surname||!email||!number||!message) return;

  setCooldown();
  showLoader();

  let ip="Noma'lum", geo="Noma'lum";
  try{const res=await fetch("https://ipapi.co/json/");const data=await res.json();ip=data.ip||"Noma'lum";geo=`${data.city||"?"}, ${data.country_name||"?"}, ISP:${data.org||"?"}`;}catch(err){console.log("IP/GEO error");}
  const userAgent=navigator.userAgent;
  const pageURL=window.location.href;

  let text=`🥳 *Yangi xabar* ✨
🕒 *Vaqt:* ${getTime()}

👤 *Ism:* ${name}
👤 *Familiya:* ${surname}
📧 *Email:* ${email}
📞 *Telefon:* ${number}

💬 *Xabar:* ${message}

🌐 *IP:* ${ip}
📍 *GEO:* ${geo}
🖥 *Brauzer:* ${userAgent}
🔗 *Page:* ${pageURL}

💎 Premium emoji bilan yuborildi! 🔥`;

  await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:CHAT_ID,text:text,parse_mode:"Markdown"})});
  if(file){const formData=new FormData();formData.append("chat_id",CHAT_ID);formData.append("document",file);await fetch(`https://api.telegram.org/bot${TOKEN}/sendDocument`,{method:"POST",body:formData});}

  showSuccess();
  resetForm();
}

form.addEventListener("submit", e=>{e.preventDefault();sendToTelegram();});
form.addEventListener("keydown", e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendToTelegram();}});
document.addEventListener("mousemove", e=>{const x=(window.innerWidth/2-e.pageX)/25;const y=(window.innerHeight/2-e.pageY)/25;form.style.transform=`rotateY(${x}deg) rotateX(${y}deg)`;});
document.addEventListener("mouseleave", ()=>{form.style.transform="rotateY(0) rotateX(0)";});
