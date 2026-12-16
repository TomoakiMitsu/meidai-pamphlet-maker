(() => {
  "use strict";

  const canvas = document.getElementById("pamphletCanvas");
  const ctx = canvas.getContext("2d");

  // Elements
  const imageInput = document.getElementById("imageInput");
  const dropzone = document.getElementById("dropzone");
  const canvasWrapper = document.getElementById("canvasWrapper");
  const fileNameLabel = document.getElementById("fileNameLabel");

  const aspectSelect = document.getElementById("aspectSelect");
  const zoomRange = document.getElementById("zoomRange");
  const zoomVal = document.getElementById("zoomVal");
  const resetPosBtn = document.getElementById("resetPosBtn");

  const cornerBtns = document.querySelectorAll("[data-corner]");
  const orientBtns = document.querySelectorAll("[data-orientation]");
  const presetBtns = document.querySelectorAll("[data-preset]");

  const outlineToggle = document.getElementById("outlineToggle");
  const outlineControls = document.getElementById("outlineControls");
  const outlineColor = document.getElementById("outlineColor");
  const outlineWidth = document.getElementById("outlineWidth");
  const outlineWidthVal = document.getElementById("outlineWidthVal");

  const shadowToggle = document.getElementById("shadowToggle");
  const shadowControls = document.getElementById("shadowControls");
  const shadowStrength = document.getElementById("shadowStrength");
  const shadowStrengthVal = document.getElementById("shadowStrengthVal");

  const titleColor = document.getElementById("titleColor");
  const badgeStyleSelect = document.getElementById("badgeStyleSelect");
  const fontSelect = document.getElementById("fontSelect");
  const yearInput = document.getElementById("yearInput");
  const showEngToggle = document.getElementById("showEngToggle");
  const mottoInput = document.getElementById("mottoInput");

  const mottoYRange = document.getElementById("mottoYRange");
  const mottoYVal = document.getElementById("mottoYVal");
  const mottoScaleRange = document.getElementById("mottoScaleRange");
  const mottoScaleVal = document.getElementById("mottoScaleVal");
  const titleScaleRange = document.getElementById("titleScaleRange");
  const titleScaleVal = document.getElementById("titleScaleVal");
  const vignetteRange = document.getElementById("vignetteRange");
  const vignetteVal = document.getElementById("vignetteVal");

  const downloadBtn = document.getElementById("downloadBtn");
  const copyBtn = document.getElementById("copyBtn");
  const shareXBtn = document.getElementById("shareXBtn");
  const saveModal = document.getElementById("saveModal");
  const saveModalBackdrop = document.getElementById("saveModalBackdrop");
  const saveModalClose = document.getElementById("saveModalClose");
  const saveModalImg = document.getElementById("saveModalImg");
  const saveModalDownload = document.getElementById("saveModalDownload");
  const toastEl = document.getElementById("toast");

  // State
  const state = {
    image: null,
    aspect: "a4",
    zoom: 100,
    panX: 0,
    panY: 0,
    corner: "top-left",
    orientation: "horizontal",
    preset: "classic",
    outlineEnabled: false,
    outlineColor: "#ffffff",
    outlineWidth: 6,
    shadowEnabled: false,
    shadowStrength: 60,
    titleColor: "#ffffff",
    badgeStyle: "outline",
    fontFamily: "Shippori Mincho",
    year: "2027",
    showEng: true,
    motto: "【勇気ある知識人】",
    mottoY: 38,
    mottoScale: 100,
    titleScale: 100,
    vignette: 15,
  };

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2800);
  }

  // Canvas dimensions based on aspect ratio
  function getCanvasSize() {
    if (state.aspect === "square") {
      return { width: 1400, height: 1400 };
    }
    if (state.aspect === "original" && state.image) {
      const iw = state.image.naturalWidth || state.image.width;
      const ih = state.image.naturalHeight || state.image.height;
      const maxDim = 1680;
      if (iw >= ih) {
        const w = Math.min(iw, maxDim);
        const h = Math.round((ih / iw) * w);
        return { width: Math.max(w, 900), height: Math.max(Math.round((ih / iw) * Math.max(w, 900)), 600) };
      } else {
        const h = Math.min(ih, maxDim);
        const w = Math.round((iw / ih) * h);
        return { width: Math.max(Math.round((iw / ih) * Math.max(h, 900)), 600), height: Math.max(h, 900) };
      }
    }
    // Default A4 portrait (1 : 1.414)
    return { width: 1200, height: 1697 };
  }

  // Draw sample campus-inspired gradient background when no image is loaded
  function drawSampleBackground(W, H) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.68);
    skyGrad.addColorStop(0, "#1c487c");
    skyGrad.addColorStop(0.6, "#35669a");
    skyGrad.addColorStop(1, "#5c8cb8");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle campus greenery silhouette at bottom
    const groundY = H * 0.62;
    const hillGrad = ctx.createLinearGradient(0, groundY, 0, H);
    hillGrad.addColorStop(0, "#18472a");
    hillGrad.addColorStop(0.45, "#235c36");
    hillGrad.addColorStop(1, "#102b19");
    ctx.fillStyle = hillGrad;
    ctx.beginPath();
    ctx.moveTo(0, groundY + H * 0.04);
    ctx.quadraticCurveTo(W * 0.25, groundY - H * 0.02, W * 0.5, groundY + H * 0.02);
    ctx.quadraticCurveTo(W * 0.78, groundY + H * 0.05, W, groundY);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Subtle geometric architectural highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
    ctx.fillRect(W * 0.14, H * 0.68, W * 0.72, H * 0.14);
    ctx.fillStyle = "rgba(255, 224, 150, 0.18)";
    ctx.fillRect(W * 0.2, H * 0.72, W * 0.6, H * 0.06);
  }

  function applyShadow(enabled, strength, scaleBase = 1200) {
    if (!enabled) {
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      return;
    }
    // Premiere-style telop shadow: crisp directional offset with tight blur
    const alpha = (strength / 100) * 0.78;
    const offset = Math.max(2, Math.round(scaleBase * 0.0024));
    ctx.shadowColor = `rgba(0, 0, 0, ${alpha.toFixed(2)})`;
    ctx.shadowBlur = Math.max(1, Math.round(scaleBase * 0.0022));
    ctx.shadowOffsetX = offset;
    ctx.shadowOffsetY = Math.round(offset * 1.15);
  }

  function drawStyledText(text, x, y, { fill, outline, outlineCol, outlineW, shadow, shadowStr, scaleBase }) {
    ctx.save();
    if (outline && outlineW > 0) {
      applyShadow(shadow, shadowStr, scaleBase);
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = outlineW;
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.strokeText(text, x, y);
      // Avoid double shadow on fill
      applyShadow(false, 0, scaleBase);
    } else {
      applyShadow(shadow, shadowStr, scaleBase);
    }
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawSpacedHorizontalText(text, x, y, align, trackingPx, styleOpts) {
    const chars = [...text];
    ctx.save();
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * trackingPx;

    let cursorX = x;
    if (align === "right") cursorX = x - totalW;
    else if (align === "center") cursorX = x - totalW / 2;

    for (let i = 0; i < chars.length; i++) {
      drawStyledText(chars[i], cursorX, y, styleOpts);
      cursorX += widths[i] + trackingPx;
    }
    ctx.restore();
    return totalW;
  }

  const ROTATE_VERTICAL_CHARS = new Set([
    "【", "】", "（", "）", "「", "」", "『", "』", "［", "］", "〈", "〉", "《", "》",
    "ー", "－", "―", "〜", "～", "…"
  ]);

  function drawVerticalText(text, centerX, startY, fontSize, stepRatio, styleOpts) {
    const chars = [...text];
    const step = fontSize * stepRatio;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const cy = startY + i * step + fontSize * 0.5;
      if (ROTATE_VERTICAL_CHARS.has(ch)) {
        ctx.save();
        ctx.translate(centerX, cy);
        ctx.rotate(Math.PI / 2);
        drawStyledText(ch, 0, 0, styleOpts);
        ctx.restore();
      } else {
        drawStyledText(ch, centerX, cy, styleOpts);
      }
    }
    ctx.restore();
    return chars.length * step;
  }

  function getContrastTextColor(hex) {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.substring(0, 2), 16) || 0;
    const g = parseInt(clean.substring(2, 4), 16) || 0;
    const b = parseInt(clean.substring(4, 6), 16) || 0;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.65 ? "#006633" : "#ffffff";
  }

  function render() {
    const { width: W, height: H } = getCanvasSize();
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }

    ctx.clearRect(0, 0, W, H);

    // 1. Background image or sample
    if (state.image) {
      const iw = state.image.naturalWidth || state.image.width;
      const ih = state.image.naturalHeight || state.image.height;
      const baseScale = Math.max(W / iw, H / ih);
      const scale = baseScale * (state.zoom / 100);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (W - dw) / 2 + state.panX;
      const dy = (H - dh) / 2 + state.panY;

      ctx.fillStyle = "#111";
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(state.image, dx, dy, dw, dh);
    } else {
      drawSampleBackground(W, H);
    }

    // 2. Subtle vignette for text legibility
    if (state.vignette > 0) {
      const vAlpha = (state.vignette / 100) * 0.75;
      const topGrad = ctx.createLinearGradient(0, 0, 0, H * 0.42);
      topGrad.addColorStop(0, `rgba(0, 12, 20, ${vAlpha.toFixed(2)})`);
      topGrad.addColorStop(1, "rgba(0, 12, 20, 0)");
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, W, H * 0.42);

      const botGrad = ctx.createLinearGradient(0, H * 0.65, 0, H);
      botGrad.addColorStop(0, "rgba(0, 12, 20, 0)");
      botGrad.addColorStop(1, `rgba(0, 12, 20, ${(vAlpha * 0.8).toFixed(2)})`);
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, H * 0.65, W, H * 0.35);
    }

    const S = Math.min(W, H);
    const padX = W * 0.055;
    const padY = H * 0.052;
    const titleScale = state.titleScale / 100;
    const yearStr = state.year.trim() || "2027";
    const fontMincho = `"${state.fontFamily}", "Noto Serif JP", serif`;
    const fontEng = `"Barlow Condensed", "Oswald", sans-serif`;

    const scaledOutlineW = state.outlineEnabled ? state.outlineWidth * (S / 1000) * 1.4 : 0;

    const titleStyle = {
      fill: state.titleColor,
      outline: state.outlineEnabled,
      outlineCol: state.outlineColor,
      outlineW: scaledOutlineW,
      shadow: state.shadowEnabled,
      shadowStr: state.shadowStrength,
      scaleBase: S,
    };

    const engStyle = {
      fill: state.outlineEnabled && state.titleColor !== "#ffffff" ? "#ffffff" : state.titleColor,
      outline: state.outlineEnabled,
      outlineCol: state.titleColor !== "#ffffff" ? state.titleColor : state.outlineColor,
      outlineW: scaledOutlineW * 0.55,
      shadow: state.shadowEnabled,
      shadowStr: state.shadowStrength,
      scaleBase: S,
    };

    const isRight = state.corner.endsWith("right");
    const isBottom = state.corner.startsWith("bottom");

    // 3. Draw "名古屋大学" + "大学案内" + "GUIDE TO NAGOYA UNIVERSITY"
    if (state.orientation === "horizontal") {
      const engSize = Math.round(S * 0.029 * titleScale);
      const titleSize = Math.round(S * 0.132 * titleScale);
      const badgeFontSize = Math.round(S * 0.025 * titleScale);
      const badgePadX = badgeFontSize * 0.58;
      const badgePadY = badgeFontSize * 0.34;
      const badgeH = badgeFontSize + badgePadY * 2;

      ctx.font = `600 ${titleSize}px ${fontMincho}`;
      ctx.textBaseline = "top";
      const titleMetrics = ctx.measureText("名古屋大学");
      const titleInkBottom =
        typeof titleMetrics.actualBoundingBoxDescent === "number" &&
        titleMetrics.actualBoundingBoxDescent > 0
          ? titleMetrics.actualBoundingBoxDescent
          : titleSize * 1.28;
      const engBlockH = state.showEng ? engSize * 1.32 : 0;
      const titleBlockH = Math.max(titleSize * 1.24, titleInkBottom);
      const badgeGap = titleSize * 0.16 + scaledOutlineW * 0.5;
      const totalH = engBlockH + titleBlockH + badgeGap + badgeH;

      const anchorX = isRight ? W - padX : padX;
      const align = isRight ? "right" : "left";
      let curY = isBottom ? H - padY - totalH : padY;

      if (state.showEng) {
        ctx.font = `600 ${engSize}px ${fontEng}`;
        drawSpacedHorizontalText(
          `GUIDE TO NAGOYA UNIVERSITY ${yearStr}`,
          anchorX,
          curY,
          align,
          engSize * 0.05,
          engStyle
        );
        curY += engBlockH;
      }

      ctx.font = `600 ${titleSize}px ${fontMincho}`;
      drawSpacedHorizontalText("名古屋大学", anchorX, curY, align, titleSize * 0.04, titleStyle);
      curY += titleBlockH + badgeGap;

      // Badge: 大学案内 2027
      const badgeText = `大学案内 ${yearStr}`;
      ctx.font = `500 ${badgeFontSize}px ${fontMincho}`;
      const textW = ctx.measureText(badgeText).width;
      const badgeW = textW + badgePadX * 2;
      const badgeX = isRight ? anchorX - badgeW : anchorX;

      ctx.save();
      if (state.badgeStyle === "filled") {
        applyShadow(state.shadowEnabled, state.shadowStrength * 0.7, S);
        ctx.fillStyle = state.titleColor;
        ctx.fillRect(badgeX, curY, badgeW, badgeH);
        applyShadow(false, 0, S);
        ctx.fillStyle = getContrastTextColor(state.titleColor);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeText, badgeX + badgeW / 2, curY + badgeH / 2 + 1);
      } else if (state.badgeStyle === "outline") {
        applyShadow(state.shadowEnabled, state.shadowStrength * 0.7, S);
        ctx.strokeStyle = state.titleColor;
        ctx.lineWidth = Math.max(1.5, S * 0.0018);
        ctx.strokeRect(badgeX, curY, badgeW, badgeH);
        ctx.fillStyle = state.titleColor;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeText, badgeX + badgeW / 2, curY + badgeH / 2 + 1);
      } else {
        ctx.textAlign = align;
        ctx.textBaseline = "top";
        drawStyledText(badgeText, anchorX, curY + badgePadY, titleStyle);
      }
      ctx.restore();
    } else {
      // Vertical mode
      const engSize = Math.round(S * 0.027 * titleScale);
      const titleSize = Math.round(S * 0.112 * titleScale);
      const charStepRatio = 1.08;
      ctx.font = `600 ${titleSize}px ${fontMincho}`;
      ctx.textBaseline = "middle";
      const gakuMetrics = ctx.measureText("学");
      const gakuBottom =
        typeof gakuMetrics.actualBoundingBoxDescent === "number" &&
        gakuMetrics.actualBoundingBoxDescent > 0
          ? gakuMetrics.actualBoundingBoxDescent
          : titleSize * 0.58;
      const titleBlockH = 4 * titleSize * charStepRatio + titleSize * 0.5 + gakuBottom;

      const badgeFontSize = Math.round(S * 0.024 * titleScale);
      const badgeLineH = badgeFontSize * 1.45;
      const badgeH = badgeLineH * 2 + badgeFontSize * 0.6;
      const badgeW = Math.max(titleSize * 0.96, badgeFontSize * 5.2);
      const badgeGap = titleSize * 0.24 + scaledOutlineW * 0.5;
      const totalH = titleBlockH + badgeGap + badgeH;

      const colX = isRight ? W - padX - titleSize * 0.52 : padX + titleSize * 0.52;
      const startY = isBottom ? H - padY - totalH : padY;

      // Opposite corner for GUIDE TO NAGOYA UNIVERSITY (matches 2025 cover)
      if (state.showEng) {
        ctx.font = `600 ${engSize}px ${fontEng}`;
        const engX = isRight ? padX : W - padX;
        const engAlign = isRight ? "left" : "right";
        const engY = isBottom ? H - padY - engSize : padY + engSize * 0.2;
        drawSpacedHorizontalText(
          `GUIDE TO NAGOYA UNIVERSITY ${yearStr}`,
          engX,
          engY,
          engAlign,
          engSize * 0.05,
          engStyle
        );
      }

      ctx.font = `600 ${titleSize}px ${fontMincho}`;
      drawVerticalText("名古屋大学", colX, startY, titleSize, charStepRatio, titleStyle);

      // Vertical 2-line badge: 大学案内 / 2 0 2 7
      const badgeX = colX - badgeW / 2;
      const badgeY = startY + titleBlockH + badgeGap;
      const spacedYear = [...yearStr].join(" ");

      ctx.save();
      ctx.font = `500 ${badgeFontSize}px ${fontMincho}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (state.badgeStyle === "filled") {
        applyShadow(state.shadowEnabled, state.shadowStrength * 0.7, S);
        ctx.fillStyle = state.titleColor;
        ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
        applyShadow(false, 0, S);
        ctx.fillStyle = getContrastTextColor(state.titleColor);
        ctx.fillText("大学案内", colX, badgeY + badgeH * 0.33);
        ctx.fillText(spacedYear, colX, badgeY + badgeH * 0.71);
      } else if (state.badgeStyle === "outline") {
        applyShadow(state.shadowEnabled, state.shadowStrength * 0.7, S);
        ctx.strokeStyle = state.titleColor;
        ctx.lineWidth = Math.max(1.5, S * 0.0018);
        ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);
        ctx.fillStyle = state.titleColor;
        ctx.fillText("大学案内", colX, badgeY + badgeH * 0.33);
        ctx.fillText(spacedYear, colX, badgeY + badgeH * 0.71);
      } else {
        drawStyledText("大学案内", colX, badgeY + badgeH * 0.33, titleStyle);
        drawStyledText(spacedYear, colX, badgeY + badgeH * 0.71, titleStyle);
      }
      ctx.restore();
    }

    // 4. Center Catchphrase: 【勇気ある知識人】 (white vertical text at horizontal center)
    const mottoText = state.motto.trim();
    if (mottoText.length > 0) {
      const mottoSize = Math.round(S * 0.025 * (state.mottoScale / 100));
      const mottoStepRatio = 1.42;
      const mottoTotalH = [...mottoText].length * mottoSize * mottoStepRatio;
      const mottoCenterY = H * (state.mottoY / 100);
      const mottoStartY = mottoCenterY - mottoTotalH / 2;

      const mottoStyle = {
        fill: "#ffffff",
        outline: state.outlineEnabled,
        outlineCol: state.outlineColor === "#ffffff" ? "rgba(0, 10, 6, 0.55)" : state.outlineColor,
        outlineW: state.outlineEnabled ? Math.max(2, scaledOutlineW * 0.4) : 0,
        shadow: state.shadowEnabled,
        shadowStr: state.shadowStrength,
        scaleBase: Math.round(S * 0.72),
      };

      ctx.font = `600 ${mottoSize}px ${fontMincho}`;
      drawVerticalText(mottoText, W / 2, mottoStartY, mottoSize, mottoStepRatio, mottoStyle);
    }

    // 5. Watermark: "SAMPLE" (bottom-right or bottom-left, never overlapping title/badge)
    ctx.save();
    const wmSize = Math.round(S * 0.03);
    const wmAlign = state.corner === "bottom-right" ? "left" : "right";
    const wmX = wmAlign === "right" ? W - padX : padX;
    const hasBottomEng = isBottom && state.orientation === "vertical" && state.showEng;
    const wmY = hasBottomEng ? H - padY - Math.round(S * 0.027 * titleScale * 2.1) - wmSize : H - padY - wmSize;

    ctx.font = `700 ${wmSize}px "Barlow Condensed", "Helvetica Neue", Arial, sans-serif`;
    drawSpacedHorizontalText("SAMPLE", wmX, wmY, wmAlign, wmSize * 0.12, {
      fill: "rgba(255, 255, 255, 0.55)",
      outline: true,
      outlineCol: "rgba(0, 0, 0, 0.28)",
      outlineW: Math.max(1.5, S * 0.002),
      shadow: false,
      shadowStr: 0,
    });
    ctx.restore();
  }

  // Load image file
  function loadImageFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("画像ファイルを選択してください");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        state.image = img;
        state.panX = 0;
        state.panY = 0;
        state.zoom = 100;
        zoomRange.value = "100";
        zoomVal.textContent = "100%";
        fileNameLabel.textContent = file.name;
        render();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  // Event Listeners: File upload & Drag/Drop
  imageInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) {
      loadImageFile(e.target.files[0]);
    }
  });

  [dropzone, canvasWrapper].forEach((el) => {
    el.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.classList.add("drag-over");
    });
    el.addEventListener("dragleave", () => {
      el.classList.remove("drag-over");
    });
    el.addEventListener("drop", (e) => {
      e.preventDefault();
      el.classList.remove("drag-over");
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        loadImageFile(e.dataTransfer.files[0]);
      }
    });
  });

  // Canvas drag-to-pan
  let isDragging = false;
  let lastClientX = 0;
  let lastClientY = 0;

  canvasWrapper.addEventListener("pointerdown", (e) => {
    if (!state.image) return;
    isDragging = true;
    lastClientX = e.clientX;
    lastClientY = e.clientY;
    canvasWrapper.setPointerCapture(e.pointerId);
  });

  canvasWrapper.addEventListener("pointermove", (e) => {
    if (!isDragging || !state.image) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = canvas.width / rect.width;
    state.panX += (e.clientX - lastClientX) * ratio;
    state.panY += (e.clientY - lastClientY) * ratio;
    lastClientX = e.clientX;
    lastClientY = e.clientY;
    render();
  });

  canvasWrapper.addEventListener("pointerup", () => {
    isDragging = false;
  });

  canvasWrapper.addEventListener("pointercancel", () => {
    isDragging = false;
  });

  // Aspect & Zoom
  aspectSelect.addEventListener("change", (e) => {
    state.aspect = e.target.value;
    state.panX = 0;
    state.panY = 0;
    render();
  });

  zoomRange.addEventListener("input", (e) => {
    state.zoom = Number(e.target.value);
    zoomVal.textContent = `${state.zoom}%`;
    render();
  });

  resetPosBtn.addEventListener("click", () => {
    state.panX = 0;
    state.panY = 0;
    state.zoom = 100;
    zoomRange.value = "100";
    zoomVal.textContent = "100%";
    render();
  });

  // 4-Corner & Orientation
  cornerBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      cornerBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.corner = btn.dataset.corner;
      render();
    });
  });

  orientBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      orientBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.orientation = btn.dataset.orientation;
      render();
    });
  });

  // Style Presets
  function syncPresetUI() {
    outlineToggle.checked = state.outlineEnabled;
    outlineControls.classList.toggle("disabled", !state.outlineEnabled);
    outlineColor.value = state.outlineColor;
    outlineWidth.value = String(state.outlineWidth);
    outlineWidthVal.textContent = `${state.outlineWidth}px`;
    shadowToggle.checked = state.shadowEnabled;
    shadowControls.classList.toggle("disabled", !state.shadowEnabled);
    shadowStrength.value = String(state.shadowStrength);
    shadowStrengthVal.textContent = `${state.shadowStrength}%`;
    titleColor.value = state.titleColor;
    badgeStyleSelect.value = state.badgeStyle;
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.preset = btn.dataset.preset;
      if (state.preset === "green") {
        state.titleColor = "#006837";
        state.outlineEnabled = true;
        state.outlineColor = "#ffffff";
        state.outlineWidth = 9;
        state.badgeStyle = "filled";
      } else {
        state.titleColor = "#ffffff";
        state.outlineEnabled = false;
        state.outlineColor = "#ffffff";
        state.outlineWidth = 6;
        state.badgeStyle = "outline";
      }
      syncPresetUI();
      render();
    });
  });

  // Detailed Settings
  outlineToggle.addEventListener("change", (e) => {
    state.outlineEnabled = e.target.checked;
    outlineControls.classList.toggle("disabled", !state.outlineEnabled);
    render();
  });

  outlineColor.addEventListener("input", (e) => {
    state.outlineColor = e.target.value;
    render();
  });

  outlineWidth.addEventListener("input", (e) => {
    state.outlineWidth = Number(e.target.value);
    outlineWidthVal.textContent = `${state.outlineWidth}px`;
    render();
  });

  shadowToggle.addEventListener("change", (e) => {
    state.shadowEnabled = e.target.checked;
    shadowControls.classList.toggle("disabled", !state.shadowEnabled);
    render();
  });

  shadowStrength.addEventListener("input", (e) => {
    state.shadowStrength = Number(e.target.value);
    shadowStrengthVal.textContent = `${state.shadowStrength}%`;
    render();
  });

  titleColor.addEventListener("input", (e) => {
    state.titleColor = e.target.value;
    render();
  });

  badgeStyleSelect.addEventListener("change", (e) => {
    state.badgeStyle = e.target.value;
    render();
  });

  fontSelect.addEventListener("change", (e) => {
    state.fontFamily = e.target.value;
    render();
  });

  yearInput.addEventListener("input", (e) => {
    state.year = e.target.value;
    render();
  });

  showEngToggle.addEventListener("change", (e) => {
    state.showEng = e.target.checked;
    render();
  });

  mottoInput.addEventListener("input", (e) => {
    state.motto = e.target.value;
    render();
  });

  mottoYRange.addEventListener("input", (e) => {
    state.mottoY = Number(e.target.value);
    mottoYVal.textContent = `${state.mottoY}%`;
    render();
  });

  mottoScaleRange.addEventListener("input", (e) => {
    state.mottoScale = Number(e.target.value);
    mottoScaleVal.textContent = `${state.mottoScale}%`;
    render();
  });

  titleScaleRange.addEventListener("input", (e) => {
    state.titleScale = Number(e.target.value);
    titleScaleVal.textContent = `${state.titleScale}%`;
    render();
  });

  vignetteRange.addEventListener("input", (e) => {
    state.vignette = Number(e.target.value);
    vignetteVal.textContent = `${state.vignette}%`;
    render();
  });

  // Export & Share
  function getCanvasBlob() {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    });
  }

  function canvasToPngFile(filename) {
    const dataUrl = canvas.toDataURL("image/png");
    const bin = atob(dataUrl.split(",")[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: "image/png" });
    return {
      dataUrl,
      blob,
      file: new File([blob], filename, { type: "image/png" }),
    };
  }

  function openSaveModal(dataUrl, filename) {
    saveModalImg.src = dataUrl;
    saveModalDownload.href = dataUrl;
    saveModalDownload.download = filename;
    saveModal.classList.remove("hidden");
  }

  function closeSaveModal() {
    saveModal.classList.add("hidden");
  }

  saveModalClose.addEventListener("click", closeSaveModal);
  saveModalBackdrop.addEventListener("click", closeSaveModal);

  downloadBtn.addEventListener("click", async () => {
    const yearSlug = (state.year.trim() || "2027").replace(/[^a-zA-Z0-9_-]/g, "");
    const filename = `nagoya-univ-pamphlet-${yearSlug}.png`;
    const isTouchMobile = window.matchMedia("(pointer: coarse)").matches;

    if (isTouchMobile) {
      const { dataUrl, file } = canvasToPngFile(filename);
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          // Pass only files so iOS/Android shows "Save Image" (Photos app) directly
          await navigator.share({ files: [file] });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      // Fallback for in-app browsers: long-press <img> to save to Photos
      openSaveModal(dataUrl, filename);
      return;
    }

    const blob = await getCanvasBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("画像を保存しました");
  });

  copyBtn.addEventListener("click", async () => {
    try {
      const blob = await getCanvasBlob();
      if (!blob || !navigator.clipboard || !window.ClipboardItem) {
        showToast("このブラウザでは画像コピーに対応していません。画像を保存をご利用ください。");
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      showToast("画像をコピーしました！Xの投稿画面で貼り付けできます");
    } catch (_) {
      showToast("コピーに失敗しました。画像を保存をご利用ください。");
    }
  });

  const SHARE_TEXT = "好きな画像で名古屋大学の大学案内風表紙を作りました！\n#名大パンフメーカー #勇気ある知識人は登録商標です";

  function openTwitterIntent() {
    const pageUrl = window.location.href.startsWith("http") ? window.location.href : "";
    const params = new URLSearchParams({ text: SHARE_TEXT });
    if (pageUrl) {
      params.set("url", pageUrl);
    }
    window.open(`https://twitter.com/intent/tweet?${params.toString()}`, "_blank", "noopener,noreferrer");
  }

  shareXBtn.addEventListener("click", async () => {
    const isTouchMobile = window.matchMedia("(pointer: coarse)").matches;
    if (isTouchMobile && navigator.canShare) {
      try {
        const yearSlug = (state.year.trim() || "2027").replace(/[^a-zA-Z0-9_-]/g, "");
        const { file } = canvasToPngFile(`nagoya-univ-pamphlet-${yearSlug}.png`);
        if (navigator.canShare({ files: [file] })) {
          const pageUrl = window.location.href.startsWith("http") ? window.location.href : "";
          await navigator.share({
            title: "名大パンフメーカー",
            text: pageUrl ? `${SHARE_TEXT}\n${pageUrl}` : SHARE_TEXT,
            files: [file],
          });
          return;
        }
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    // Desktop / fallback: copy image to clipboard so user can paste directly in X composer
    let copied = false;
    if (navigator.clipboard && window.ClipboardItem) {
      try {
        await navigator.clipboard.write([
          new ClipboardItem({
            "image/png": getCanvasBlob().then((b) => {
              if (!b) throw new Error("Blob error");
              return b;
            }),
          }),
        ]);
        copied = true;
      } catch (_) {
        copied = false;
      }
    }

    openTwitterIntent();
    if (copied) {
      showToast("画像をコピーしました！Xの投稿画面で貼り付け（Cmd+V / Ctrl+V）できます");
    } else {
      showToast("Xの投稿画面を開きました。保存した画像を添付して投稿してください");
    }
  });

  // Initial state & font loading
  syncPresetUI();
  render();
  if (document.fonts) {
    if (document.fonts.ready) {
      document.fonts.ready.then(() => {
        render();
      });
    }
    if (typeof document.fonts.addEventListener === "function") {
      document.fonts.addEventListener("loadingdone", () => {
        render();
      });
    }
  }
})();
