const CAPTURE_WIDTH = 320;
const CAPTURE_HEIGHT = 240;

const composeCanvas = document.getElementById('composeCanvas');
const context = composeCanvas.getContext('2d');
const stripContainer = document.getElementById('photostrip-container');
const loadingText = document.getElementById('loading');
const downloadBtn = document.getElementById('downloadBtn');
const finalStripImage = document.getElementById('finalStrip');

let loadedImages = [];
let currentLayout = 'strip';
let currentTheme = 'none';

// --- CẬP NHẬT GÓI 'CHRISTMAS' (CHO CẢ 2 LAYOUT) ---
const THEME_DATA = {
  'christmas': [
    // 10 sticker, rải đều
    // GÓC
    { src: 'images/giangsinh1.png', strip: { w: 40, t: 10, l: 15 }, grid: { w: 40, t: 5, l: 5 } }, // Top-Left
    { src: 'images/giangsinh2.png', strip: { w: 40, t: 10, r: 15 }, grid: { w: 40, t: 5, r: 5 } }, // Top-Right
    { src: 'images/giangsinh5.png', strip: { w: 40, b: 50, l: 15 }, grid: { w: 40, b: 50, l: 5 } }, // Bottom-Left
    { src: 'images/giangsinh7.png', strip: { w: 45, b: 50, r: 15 }, grid: { w: 45, b: 50, r: 5 } }, // Bottom-Right
    
    // "VAI" (Nằm trên "dấu cộng" ngang)
    { src: 'images/giangsinh3.png', strip: { w: 45, t: 300, l: 20 }, grid: { w: 45, t: 225, l: 10 } }, // Vai trái
    { src: 'images/giangsinh4.png', strip: { w: 45, t: 400, r: 10 }, grid: { w: 45, t: 225, r: 10 } }, // Vai phải
    
    // "HÔNG" (Nằm trên "dấu cộng" dọc)
    { src: 'images/giangsinh1.png', strip: { w: 35, t: 150, r: 5 }, grid: { w: 35, t: 10, l: 305 } }, // Hông trên
    { src: 'images/giangsinh5.png', strip: { w: 35, t: 600, l: 5 }, grid: { w: 35, b: 50, l: 305 } }, // Hông dưới

    // GIỮA (Nằm trên "dấu cộng" trung tâm)
    { src: 'images/giangsinh2.png', strip: { w: 40, t: 800, r: 20 }, grid: { w: 40, t: 225, l: 305 } },
    { src: 'images/giangsinh7.png', strip: { w: 40, t: 900, l: 10 }, grid: { w: 40, t: 270, r: 305 } }
  ],
  'cute': [
    // 10 sticker, rải đều (bản đã sửa)
    { src: 'images/cat.png', strip: { w: 40, t: 10, l: 15 }, grid: { w: 35, t: 5, l: 5 } }, 
    { src: 'images/panda.png', strip: { w: 45, t: 70, r: 20 }, grid: { w: 40, t: 5, r: 5 } }, 
    { src: 'images/cat (1).png', strip: { w: 35, b: 10, l: 15 }, grid: { w: 35, b: 50, l: 5 } },
    { src: 'images/sun.png', strip: { w: 50, t: 850, l: 5 }, grid: { w: 40, b: 50, r: 5 } }, 
    { src: 'images/sun (1).png', strip: { w: 40, t: 350, l: 25 }, grid: { w: 40, t: 225, l: 10 } },
    { src: 'images/sun (2).png', strip: { w: 35, t: 650, l: 40 }, grid: { w: 40, t: 225, r: 10 } }, 
    { src: 'images/nature.png', strip: { w: 35, t: 150, l: 5 }, grid: { w: 35, t: 10, l: 305 } },
    { src: 'images/wu-kong.png', strip: { w: 50, t: 420, r: 5 }, grid: { w: 35, b: 50, l: 305 } }, 
    { src: 'images/panda.png', strip: { w: 45, t: 680, l: 20 }, grid: { w: 35, t: 225, l: 305 } },
    { src: 'images/cat.png', strip: { w: 40, t: 760, r: 10 }, grid: { w: 35, t: 270, r: 305 } }
  ],
  'weather': [
    // (Gói này bạn chưa tải ảnh về)
    { src: 'images/weather_sun.png', strip: { w: 80, t: 10, l: 10 }, grid: { w: 80, t: 10, l: 10 } },
    { src: 'images/cute_cloud.png', strip: { w: 70, t: 50, r: 20 }, grid: { w: 70, t: 50, r: 20 } },
  ]
};

// Hàm chọn Khung Màu (Nền)
function selectColorFrame(color, buttonElement) {
  stripContainer.style.backgroundColor = color;
  document.querySelectorAll('.color-swatch').forEach(btn => btn.classList.remove('selected'));
  buttonElement.classList.add('selected');
  drawPhotostrip(currentLayout); // Cập nhật nền cho khoảng hở
}

// Hàm chọn Viền Hiệu Ứng (CSS)
function selectEffectFrame(frameClass, buttonElement) {
  if (finalStripImage) {
    finalStripImage.className = 'photo-strip ' + frameClass;
  }
  document.querySelectorAll('.frame-button').forEach(btn => btn.classList.remove('selected'));
  buttonElement.classList.add('selected');
}

// Hàm xóa tất cả sticker
function clearStickers() {
  const stickers = stripContainer.querySelectorAll('.draggable-sticker');
  stickers.forEach(sticker => sticker.remove());
}

// Hàm thêm 1 sticker (CỐ ĐỊNH)
function addSticker(stickerData) {
  const sticker = document.createElement('img');
  sticker.src = stickerData.src;
  sticker.className = 'draggable-sticker';
  sticker.style.width = stickerData.w + 'px';
  
  if (stickerData.t !== undefined) sticker.style.top = stickerData.t + 'px';
  if (stickerData.l !== undefined) sticker.style.left = stickerData.l + 'px';
  if (stickerData.b !== undefined) sticker.style.bottom = stickerData.b + 'px';
  if (stickerData.r !== undefined) sticker.style.right = stickerData.r + 'px';

  stripContainer.appendChild(sticker);
}

// Hàm sắp xếp lại sticker
function repositionStickers() {
  clearStickers();
  if (currentTheme === 'none') return;

  const theme = THEME_DATA[currentTheme];
  if (!theme) return;

  theme.forEach(sticker => {
    const data = (currentLayout === 'grid') ? sticker.grid : sticker.strip;
    if (data) {
      addSticker({
        src: sticker.src,
        w: data.w,
        t: data.t,
        l: data.l,
        b: data.b,
        r: data.r
      });
    }
  });
}

// Hàm áp dụng Gói Sticker
function applyTheme(themeName, buttonElement) {
  currentTheme = themeName; 
  repositionStickers(); 
  
  document.querySelectorAll('.theme-button').forEach(btn => btn.classList.remove('selected'));
  buttonElement.classList.add('selected');
}

// Hàm vẽ ảnh dải (Layout)
function drawPhotostrip(layoutType) {
  if (loadedImages.length === 0) return;

  const numPhotos = loadedImages.length;
  context.clearRect(0, 0, composeCanvas.width, composeCanvas.height);
  currentLayout = layoutType;
  
  const GAP = 10; 
  const backgroundColor = stripContainer.style.backgroundColor || '#FFFFFF';

  document.querySelectorAll('.layout-button').forEach(btn => btn.classList.remove('selected'));
  if (layoutType === 'grid') {
    document.querySelector('#layout-grid').classList.add('selected');
  } else {
    document.querySelector('#layout-strip').classList.add('selected');
  }
  
  const footer = document.getElementById('footer-text');
  
  if (layoutType === 'grid' && numPhotos >= 4) {
    // VẼ LƯỚI 2x2
    composeCanvas.width = CAPTURE_WIDTH * 2 + GAP;
    composeCanvas.height = CAPTURE_HEIGHT * 2 + GAP;
    
    context.fillStyle = backgroundColor;
    context.fillRect(0, 0, composeCanvas.width, composeCanvas.height);

    context.drawImage(loadedImages[0], 0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    context.drawImage(loadedImages[1], CAPTURE_WIDTH + GAP, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    context.drawImage(loadedImages[2], 0, CAPTURE_HEIGHT + GAP, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    context.drawImage(loadedImages[3], CAPTURE_WIDTH + GAP, CAPTURE_HEIGHT + GAP, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    
    stripContainer.style.width = (composeCanvas.width + 30) + 'px';
    footer.style.width = composeCanvas.width + 'px'; 
  } else {
    // VẼ DẢI DỌC
    composeCanvas.width = CAPTURE_WIDTH;
    composeCanvas.height = (CAPTURE_HEIGHT * numPhotos) + (GAP * (numPhotos - 1));

    context.fillStyle = backgroundColor;
    context.fillRect(0, 0, composeCanvas.width, composeCanvas.height);

    loadedImages.forEach((img, index) => {
      const yPos = index * (CAPTURE_HEIGHT + GAP);
      context.drawImage(img, 0, yPos, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    });
    
    stripContainer.style.width = CAPTURE_WIDTH + 30 + 'px';
    footer.style.width = composeCanvas.width + 'px';
  }
  
  finalStripImage.src = composeCanvas.toDataURL('image/png');
  finalStripImage.style.display = 'block';
  loadingText.style.display = 'none';
  downloadBtn.disabled = false;
  
  repositionStickers(); 
}

// Hàm tải ảnh
function downloadImage() {
  downloadBtn.textContent = 'Đang xử lý...';
  downloadBtn.disabled = true;
  const captureTarget = document.getElementById('photostrip-container');

  html2canvas(captureTarget, { useCORS: true, backgroundColor: null, logging: true })
    .then(canvas => {
      const finalImage = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = finalImage;
      a.download = `photostrip_${currentLayout}_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      downloadBtn.textContent = '⬇️ Tải Ảnh Về';
      downloadBtn.disabled = false;
    }).catch(err => {
      alert("Lỗi khi tạo ảnh. Vui lòng thử lại.");
      console.error(err);
      downloadBtn.textContent = '⬇️ Tải Ảnh Về';
      downloadBtn.disabled = false;
    });
}

// Hàm chạy khi tải trang
window.onload = () => {
  downloadBtn.disabled = true;
  downloadBtn.onclick = downloadImage; 

  // Thêm Event Listener cho các nút
  document.querySelector('#layout-strip').addEventListener('click', () => drawPhotostrip('strip'));
  document.querySelector('#layout-grid').addEventListener('click', () => drawPhotostrip('grid'));

  document.querySelectorAll('.color-swatch').forEach(btn => {
    btn.addEventListener('click', () => {
        selectColorFrame(btn.style.backgroundColor, btn);
    });
  });
  
  document.querySelectorAll('.frame-button').forEach(btn => {
    btn.addEventListener('click', () => selectEffectFrame(btn.dataset.frameClass, btn));
  });
  
  document.querySelectorAll('.theme-button').forEach(btn => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.theme, btn));
  });

  // Tải dữ liệu ảnh
  const photoDataJSON = sessionStorage.getItem('photoData');
  if (!photoDataJSON) {
    loadingText.textContent = 'Không tìm thấy ảnh. Vui lòng quay lại trang chụp.';
    return;
  }

  const photoDataUrls = JSON.parse(photoDataJSON);
  if (photoDataUrls.length < 4) {
    document.querySelector('#layout-grid').disabled = true;
  }
  
  const imagePromises = photoDataUrls.map(url => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  });

  Promise.all(imagePromises).then(images => {
    loadedImages = images;
    
    // Đặt giá trị mặc định
    selectColorFrame('#FFFFFF', document.querySelector('.color-swatch'));
    selectEffectFrame('', document.querySelector('.frame-button[data-frame-class=""]'));
    applyTheme('none', document.querySelector('.theme-button[data-theme="none"]'));
    
    drawPhotostrip('strip'); // Vẽ layout dọc mặc định
  }).catch(err => {
    console.error("Lỗi khi tải ảnh:", err);
    loadingText.textContent = "Đã xảy ra lỗi khi tải ảnh.";
  });
};