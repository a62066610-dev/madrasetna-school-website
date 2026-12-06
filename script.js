// الباسورد بتاعك - مش باين للي بيشوف الموقع، بيبان نقط بس
const MY_PASSWORD = "86518651";
let currentAction = "";

function openPassword(action){
  currentAction = action;
  document.getElementById('passBox').style.display = 'flex';
  document.getElementById('passInput').value = "";
  document.getElementById('passInput').focus();
}

function closePassword(){
  document.getElementById('passBox').style.display = 'none';
}

function checkPassword(){
  let p = document.getElementById('passInput').value;
  if(p === MY_PASSWORD){
    closePassword();
    if(currentAction === 'upload'){
      document.getElementById('fileInput').click();
    }
    if(currentAction === 'delete'){
      localStorage.removeItem('jadwal');
      document.getElementById('viewer').innerHTML = "<p>تم حذف الجدول</p>";
      alert("تم الحذف بنجاح");
    }
  } else {
    alert("الباسورد غلط!");
  }
}

document.getElementById('fileInput').addEventListener('change', function(e){
  let file = e.target.files[0];
  if(!file) return;
  let reader = new FileReader();
  reader.onload = function(){
    try{ localStorage.setItem('jadwal', reader.result); }catch(err){}
    showFile(file, reader.result);
  };
  reader.readAsDataURL(file);
});

function showFile(file, dataUrl){
  let viewer = document.getElementById('viewer');
  viewer.innerHTML = "جاري تحميل الجدول...";

  // لو PDF حوله لصور عشان العلامة السودة متظهرش
  if(file.name.toLowerCase().endsWith('.pdf')){
    let base64 = dataUrl.split(',')[1];
    let binary = atob(base64);
    let bytes = new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++) bytes[i] = binary.charCodeAt(i);

    pdfjsLib.getDocument({data: bytes}).promise.then(async function(pdf){
      viewer.innerHTML = "";
      for(let i=1; i<=pdf.numPages; i++){
        let page = await pdf.getPage(i);
        let canvas = document.createElement('canvas');
        let ctx = canvas.getContext('2d');
        let viewport = page.getViewport({scale: 2});
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({canvasContext: ctx, viewport: viewport}).promise;
        let img = document.createElement('img');
        img.src = canvas.toDataURL();
        viewer.appendChild(img);
      }
    });
  } else {
    // لو صورة اعرضها على طول
    viewer.innerHTML = `<img src="${dataUrl}">`;
  }
}