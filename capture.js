const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');
const takePhotoBtn = document.getElementById('takePhotoBtn');
const countdownOverlay = document.getElementById('countdown');
const snapshotGallery = document.getElementById('snapshot-gallery');
const radioButtons = document.querySelectorAll('input[name="photoCount"]');

const CAPTURE_WIDTH = 320;
const CAPTURE_HEIGHT = 240;
canvas.width = CAPTURE_WIDTH;
canvas.height = CAPTURE_HEIGHT;

let selectedFilter = 'none';

function selectFilter(filterValue, buttonElement) {
  selectedFilter = filterValue;
  video.style.filter = filterValue;
  document.querySelectorAll('.filter-button').forEach(btn => {
    btn.classList.remove('selected');
  });
  buttonElement.classList.add('selected');
}

navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    video.srcObject = stream;
  })
  .catch(error => {
    alert('Không thể truy cập camera: ' + error.message);
    console.error("Lỗi Camera:", error);
  });

takePhotoBtn.onclick = startPhotoBurst;

// Hàm tạo các ô trống (slots)
function updateSnapshotSlots(count) {
  snapshotGallery.innerHTML = ''; // Xóa các ô cũ
  
  // MỚI: Thay đổi lưới tùy theo số lượng
  if (count == 4) {
    snapshotGallery.style.gridTemplateColumns = 'repeat(2, 1fr)';
  } else { // 6 ảnh
    snapshotGallery.style.gridTemplateColumns = 'repeat(3, 1fr)';
  }
  
  for (let i = 0; i < count; i++) {
    const slot = document.createElement('div');
    slot.className = 'snapshot-slot';
    snapshotGallery.appendChild(slot);
  }
}

// Lắng nghe sự kiện khi bấm radio button
radioButtons.forEach(radio => {
  radio.addEventListener('change', (e) => {
    updateSnapshotSlots(e.target.value); // Cập nhật số ô VÀ layout
  });
});

// Tải trang, tự động tạo 4 ô (với layout 2 cột)
window.addEventListener('DOMContentLoaded', () => {
  updateSnapshotSlots(4);
});


// Hàm này giờ sẽ tìm ô trống và lấp ảnh vào
function addSnapshotToPreview(dataURL) {
  const emptySlot = snapshotGallery.querySelector('.snapshot-slot:empty');
  
  if (emptySlot) {
    const img = document.createElement('img');
    img.src = dataURL;
    img.className = 'snapshot-preview';
    emptySlot.appendChild(img);
  }
}

function capturePhoto() {
  context.save();
  context.filter = selectedFilter; 
  context.scale(-1, 1);
  context.translate(-CAPTURE_WIDTH, 0);
  context.drawImage(video, 0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
  context.restore();
  return canvas.toDataURL('image/png');
}

function startPhotoBurst() {
  const photosToTake = parseInt(document.querySelector('input[name="photoCount"]:checked').value, 10);
  takePhotoBtn.disabled = true;
  takePhotoBtn.textContent = 'Chuẩn bị...';
  
  updateSnapshotSlots(photosToTake); 
  
  runPhotoLoop(photosToTake, []); 
}

function runPhotoLoop(photosLeft, capturedPhotos) {
  if (photosLeft <= 0) {
    takePhotoBtn.textContent = 'Đang chuyển trang...';
    sessionStorage.setItem('photoData', JSON.stringify(capturedPhotos));
    window.location.href = 'editor.html';
    return;
  }

  takePhotoBtn.textContent = `Còn ${photosLeft} ảnh...`;
  countdownOverlay.style.display = 'flex';
  let count = 3;
  countdownOverlay.textContent = count;

  const countdownInterval = setInterval(() => {
    count--;
    countdownOverlay.textContent = count;
    if (count === 0) {
      clearInterval(countdownInterval);
      countdownOverlay.textContent = '📸';
      
      const dataURL = capturePhoto();
      capturedPhotos.push(dataURL);
      
      addSnapshotToPreview(dataURL);

      setTimeout(() => {
        countdownOverlay.style.display = 'none';
        setTimeout(() => {
          runPhotoLoop(photosLeft - 1, capturedPhotos);
        }, 1000); 
      }, 500);
    }
  }, 1000);
}