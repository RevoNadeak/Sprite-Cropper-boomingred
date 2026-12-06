let currentImage = null;
let croppedResults = [];
let zoomScale = 1;
let currentFileName = "";
let customBaseName = "";

const OFFICIAL_BRAND = "by BoomingRED";

const tamperWarning =
    document.getElementById("tamperWarning");

let applicationLocked = false;


function lockApplication() {

    if (applicationLocked) {
        return;
    }

    applicationLocked = true;

    tamperWarning.classList.remove("hidden");

    document.body.style.overflow = "hidden";

}


function verifyBrandIntegrity() {

    const attribution =
        document.getElementById("brandAttribution");

    if (
        !attribution ||
        attribution.textContent !== OFFICIAL_BRAND
    ) {

        lockApplication();

        return false;

    }

    return !applicationLocked;

}


// Pemeriksaan saat aplikasi dibuka
verifyBrandIntegrity();


// Pantau perubahan atribusi selama aplikasi berjalan
const brandObserver = new MutationObserver(function () {

    verifyBrandIntegrity();

});

brandObserver.observe(document.body, {
    childList: true,
    characterData: true,
    subtree: true
});


// Pemeriksaan tambahan sebelum interaksi pengguna
document.addEventListener(
    "click",
    function (event) {

        if (!verifyBrandIntegrity()) {

            event.preventDefault();
            event.stopImmediatePropagation();

        }

    },
    true
);

const previewStage =
    document.getElementById("previewStage");

const gridCanvas =
    document.getElementById("gridCanvas");

const zoomOut =
    document.getElementById("zoomOut");

const zoomIn =
    document.getElementById("zoomIn");

const zoomFit =
    document.getElementById("zoomFit");

const zoomLevel =
    document.getElementById("zoomLevel");

const gridContext =
    gridCanvas.getContext("2d");
const showSpriteNumbers =
    document.getElementById(
        "showSpriteNumbers"
    );
const showSpriteGrid =
    document.getElementById("showSpriteGrid");
const fileInput = document.getElementById("fileInput");
const selectButton = document.getElementById("selectButton");
const dropZone = document.getElementById("dropZone");

const fileInfo = document.getElementById("fileInfo");
const previewSection = document.getElementById("previewSection");

const fileName = document.getElementById("fileName");
const imageSize = document.getElementById("imageSize");
const status = document.getElementById("status");

const imagePreview = document.getElementById("imagePreview");
const spriteSettings =
    document.getElementById("spriteSettings");

const spriteCalculation =
    document.getElementById("spriteCalculation");

const selectedSpriteSize =
    document.getElementById("selectedSpriteSize");

const spriteColumns =
    document.getElementById("spriteColumns");

const spriteRows =
    document.getElementById("spriteRows");

const totalSprites =
    document.getElementById("totalSprites");

const spriteSizeStatus =
    document.getElementById("spriteSizeStatus");

const spriteSizeOptions =
    document.querySelectorAll(
        'input[name="spriteSize"]'
    );
const previewContainer =
    document.getElementById("previewContainer");

const backgroundOptions =
    document.querySelectorAll(
        'input[name="previewBackground"]'
    );
const cropSettings =
    document.getElementById("cropSettings");

const cropModeOptions =
    document.querySelectorAll(
        'input[name="cropMode"]'
    );

const singleCropInput =
    document.getElementById("singleCropInput");

const multiCropInput =
    document.getElementById("multiCropInput");

cropModeOptions.forEach(function (option) {

    option.addEventListener("change", function () {

        const mode = option.value;

        // Sembunyikan semua input terlebih dahulu
        singleCropInput.classList.add("hidden");
        multiCropInput.classList.add("hidden");


        // Single Sprite dan Sprite Panjang
        if (
            mode === "single" ||
            mode === "long"
        ) {

            singleCropInput.classList.remove("hidden");

        }


        // Multi Sprite
        if (mode === "multi") {

            multiCropInput.classList.remove("hidden");

        }

    });

});

const singleSpriteNumber =
    document.getElementById("singleSpriteNumber");

const rangeList =
    document.getElementById("rangeList");

const addRange =
    document.getElementById("addRange");

const cropButton =
    document.getElementById("cropButton");

const customFileName =
    document.getElementById("customFileName");

const cropStatus =
    document.getElementById("cropStatus");

const cropPreview =
    document.getElementById("cropPreview");

const cropPreviewList =
    document.getElementById("cropPreviewList");
const downloadCropButton =
    document.getElementById("downloadCropButton");
const downloadScaleOptions =
    document.querySelectorAll('input[name="downloadScale"]');

// =========================
// SELECT FILE
// =========================

selectButton.addEventListener("click", function () {
    fileInput.click();
});


fileInput.addEventListener("change", function () {

    if (fileInput.files.length === 0) {
        return;
    }

    const file =
        fileInput.files[0];


    currentFileName = file.name.replace(/\.[^/.]+$/, "");


    handleFile(file);

});

// =========================
// PREVIEW BACKGROUND
// =========================

backgroundOptions.forEach(function (option) {

    option.addEventListener("change", function () {

        if (option.value === "white") {

            previewContainer.classList.add(
                "white-background"
            );

        } else {

            previewContainer.classList.remove(
                "white-background"
            );

        }

    });

});

// =========================
// DRAG & DROP
// =========================

dropZone.addEventListener("dragover", function (event) {

    event.preventDefault();

    dropZone.classList.add("drag-over");

});


dropZone.addEventListener("dragleave", function () {

    dropZone.classList.remove("drag-over");

});


dropZone.addEventListener("drop", function (event) {

    event.preventDefault();

    dropZone.classList.remove("drag-over");

    const files = event.dataTransfer.files;

    if (files.length === 0) {
        return;
    }

    handleFile(files[0]);

});

// =========================
// SPRITE SIZE
// =========================

spriteSizeOptions.forEach(function (option) {

    option.addEventListener("change", function () {

        calculateSpriteGrid(
            Number(option.value)
        );

    });

});
function calculateSpriteGrid(spriteSize) {

    if (!currentImage) {
        return;
    }

    const width = currentImage.naturalWidth;
    const height = currentImage.naturalHeight;


    const widthValid =
        width % spriteSize === 0;

    const heightValid =
        height % spriteSize === 0;


    const columns =
        width / spriteSize;

    const rows =
        height / spriteSize;


    selectedSpriteSize.textContent =
        spriteSize + " × " + spriteSize + " px";


    spriteCalculation.classList.remove(
        "hidden"
    );


    if (!widthValid || !heightValid) {

        spriteColumns.textContent =
            widthValid ? columns : "-";

        spriteRows.textContent =
            heightValid ? rows : "-";

        totalSprites.textContent = "-";


        spriteSizeStatus.textContent =
            "Ukuran sheet tidak cocok dengan ukuran sprite.";

        spriteSizeStatus.classList.add(
            "error"
        );

        return;
    }


    const total =
        columns * rows;


    spriteColumns.textContent =
        columns;

    spriteRows.textContent =
        rows;

    totalSprites.textContent =
        total;


    spriteSizeStatus.textContent =
        "Ukuran sheet valid dan siap diproses.";

    spriteSizeStatus.classList.remove(
        "error"
    );
  drawSpriteGrid();

}

// =========================
// FILE HANDLER
// =========================

function handleFile(file) {

    resetInterface();


    // Periksa MIME type terlebih dahulu
    if (file.type !== "image/png") {

        showError("File harus berformat PNG.");

        return;
    }


    // Periksa PNG signature
    checkPNGSignature(file)
        .then(function (isPNG) {

            if (!isPNG) {

                showError(
                    "File bukan PNG yang valid."
                );

                return;
            }


            // File valid
            loadPNG(file);

        })
        .catch(function () {

            showError(
                "Gagal membaca file."
            );

        });

}


// =========================
// PNG SIGNATURE
// =========================

async function checkPNGSignature(file) {

    const buffer = await file.slice(0, 8).arrayBuffer();

    const bytes = new Uint8Array(buffer);


    const pngSignature = [
        137,
        80,
        78,
        71,
        13,
        10,
        26,
        10
    ];


    if (bytes.length !== 8) {
        return false;
    }


    for (let i = 0; i < 8; i++) {

        if (bytes[i] !== pngSignature[i]) {
            return false;
        }

    }


    return true;
}


// =========================
// LOAD PNG
// =========================

function loadPNG(file) {

    const imageURL = URL.createObjectURL(file);

    const image = new Image();
    currentImage = image;

    image.onload = function () {

        fileInfo.classList.remove("hidden");
        previewSection.classList.remove("hidden");
        spriteSettings.classList.remove("hidden");
        cropSettings.classList.remove("hidden");

        fileName.textContent = file.name;


        imageSize.textContent =
            image.naturalWidth +
            " × " +
            image.naturalHeight +
            " px";


        status.textContent =
            "PNG valid dan siap diproses.";

        status.classList.remove("error");


        imagePreview.src = imageURL;
        zoomScale = 1;

updateZoom();
// Default sprite size: 32 × 32
spriteSizeOptions.forEach(function (option) {
    option.checked = option.value === "32";
});

calculateSpriteGrid(32);

        // Bersihkan object URL ketika gambar selesai digunakan
        imagePreview.onload = function () {

            URL.revokeObjectURL(imageURL);

        };

    };


    image.onerror = function () {

        URL.revokeObjectURL(imageURL);

        showError(
            "PNG tidak dapat dibaca oleh browser."
        );

    };


    image.src = imageURL;

}


// =========================
// ERROR
// =========================

function showError(message) {

    fileInfo.classList.remove("hidden");

    previewSection.classList.add("hidden");


    fileName.textContent = "-";
    imageSize.textContent = "-";


    status.textContent = message;

    status.classList.add("error");

}


// =========================
// RESET
// =========================

function resetInterface() {

    fileInfo.classList.add("hidden");
    previewSection.classList.add("hidden");

    spriteSettings.classList.add("hidden");
    spriteCalculation.classList.add("hidden");

    status.classList.remove("error");

    imagePreview.removeAttribute("src");

    zoomScale = 1;

    clearGrid();

    zoomLevel.textContent = "100%";
    cropSettings.classList.add("hidden");

    singleSpriteNumber.value = "";

    cropStatus.classList.add("hidden");

    cropModeOptions.forEach(
      function (option) {
        option.checked = false;
      }
    );
  rangeList.innerHTML = `
    <div class="sprite-range">

        <span>Sprite</span>

        <input
            type="number"
            class="range-start"
            min="1"
            placeholder="Mulai"
        >

        <span>hingga</span>

        <input
            type="number"
            class="range-end"
            min="1"
            placeholder="Akhir"
        >

        <button
            type="button"
            class="remove-range"
            title="Hapus range"
        >
            −
        </button>

    </div>
`;
  downloadCropButton.disabled = false;

downloadCropButton.textContent =
    "DOWNLOAD HASIL";

cropPreview.classList.add("hidden");

cropPreviewList.innerHTML = "";

croppedResults = []; "";
}

// =========================
// DRAW SPRITE GRID
// =========================

function drawSpriteGrid() {

    if (!currentImage) {
        return;
    }


    const selectedSize =
        document.querySelector(
            'input[name="spriteSize"]:checked'
        );


    if (!selectedSize) {
        clearGrid();
        return;
    }


    const spriteSize =
        Number(selectedSize.value);


    const width =
        currentImage.naturalWidth;

    const height =
        currentImage.naturalHeight;


    const columns =
        width / spriteSize;

    const rows =
        height / spriteSize;


    if (
        width % spriteSize !== 0 ||
        height % spriteSize !== 0
    ) {

        clearGrid();
        return;

    }


    /*
        Canvas menggunakan ukuran asli gambar.
        CSS kemudian mengecilkan/membesarkannya
        bersama gambar.
    */

    gridCanvas.width = width;
    gridCanvas.height = height;


    gridContext.clearRect(
        0,
        0,
        width,
        height
    );


    if (showSpriteGrid.checked) {

    // Grid
    gridContext.strokeStyle =
        "rgba(220, 20, 60, 0.75)";

    gridContext.lineWidth = 1;
for (let x = 0; x <= columns; x++) {

        const position =
            x * spriteSize + 0.5;

        gridContext.beginPath();

        gridContext.moveTo(
            position,
            0
        );

        gridContext.lineTo(
            position,
            height
        );

        gridContext.stroke();

    }


    for (let y = 0; y <= rows; y++) {

        const position =
            y * spriteSize + 0.5;

        gridContext.beginPath();

        gridContext.moveTo(
            0,
            position
        );

        gridContext.lineTo(
            width,
            position
        );

        gridContext.stroke();

    }
}
    

  if (showSpriteNumbers.checked) {
    // Nomor sprite
    const totalSprites =
        columns * rows;


    const fontSize =
        Math.max(
            10,
            Math.min(
                spriteSize * 0.3,
                24
            )
        );


    gridContext.font =
        "bold " + fontSize + "px Arial";

    gridContext.textAlign = "center";
    gridContext.textBaseline = "middle";


    for (
        let spriteNumber = 1;
        spriteNumber <= totalSprites;
        spriteNumber++
    ) {

        const index =
            spriteNumber - 1;


        const column =
            index % columns;

        const row =
            Math.floor(index / columns);


        const centerX =
            column * spriteSize +
            spriteSize / 2;

        const centerY =
            row * spriteSize +
            spriteSize / 2;


        const text =
            String(spriteNumber);


        // Background nomor
        const textWidth =
            gridContext.measureText(text).width;


        const boxWidth =
            textWidth + 8;

        const boxHeight =
            fontSize + 6;


        gridContext.fillStyle =
            "rgba(0, 0, 0, 0.65)";


        gridContext.fillRect(
            centerX - boxWidth / 2,
            centerY - boxHeight / 2,
            boxWidth,
            boxHeight
        );


        // Text
        gridContext.fillStyle =
            "#ffffff";


        gridContext.fillText(
            text,
            centerX,
            centerY
        );

    }
}

}
showSpriteNumbers.addEventListener(
    "change",
    function () {

        drawSpriteGrid();

    }
);
showSpriteGrid.addEventListener(
    "change",
    function () {
        drawSpriteGrid();
    }
);
function clearGrid() {

    gridContext.clearRect(
        0,
        0,
        gridCanvas.width,
        gridCanvas.height
    );

}

// =========================
// ZOOM
// =========================

function updateZoom() {

    if (!currentImage) {
        return;
    }


    const width =
        currentImage.naturalWidth * zoomScale;


    const height =
        currentImage.naturalHeight * zoomScale;


    previewStage.style.width =
        width + "px";

    previewStage.style.height =
        height + "px";


    imagePreview.style.width =
        width + "px";

    imagePreview.style.height =
        height + "px";


    gridCanvas.style.width =
        width + "px";

    gridCanvas.style.height =
        height + "px";


    zoomLevel.textContent =
        Math.round(zoomScale * 100) + "%";

}
zoomOut.addEventListener(
    "click",
    function () {

        zoomScale =
            Math.max(
                0.1,
                zoomScale - 0.1
            );

        updateZoom();

    }
);


zoomIn.addEventListener(
    "click",
    function () {

        zoomScale =
            Math.min(
                8,
                zoomScale + 0.1
            );

        updateZoom();

    }
);
zoomFit.addEventListener(
    "click",
    function () {

        if (!currentImage) {
            return;
        }


        const containerWidth =
            previewContainer.clientWidth - 40;


        const imageWidth =
            currentImage.naturalWidth;


        if (
            imageWidth <= containerWidth
        ) {

            zoomScale = 1;

        } else {

            zoomScale =
                containerWidth /
                imageWidth;

        }


        updateZoom();

    }
);

// =========================
// CROP MODE
// =========================

cropModeOptions.forEach(function (option) {

    option.addEventListener("change", function () {

        const mode = option.value;


        singleCropInput.classList.add(
            "hidden"
        );

        multiCropInput.classList.add(
            "hidden"
        );


        if (
            mode === "single" ||
            mode === "long"
        ) {

            singleCropInput.classList.remove(
                "hidden"
            );

        }


        if (mode === "multi") {

            multiCropInput.classList.remove(
                "hidden"
            );

        }

    });

});

// =========================
// ADD RANGE
// =========================

addRange.addEventListener(
    "click",
    function () {

        const range =
            document.createElement("div");

        range.className =
            "sprite-range";


        range.innerHTML = `
            <span>dan</span>

            <input
                type="number"
                class="range-start"
                min="1"
                placeholder="Mulai"
            >

            <span>hingga</span>

            <input
                type="number"
                class="range-end"
                min="1"
                placeholder="Akhir"
            >

            <button
                type="button"
                class="remove-range"
                title="Hapus range"
            >
                −
            </button>
        `;


        rangeList.appendChild(range);

    }
);
rangeList.addEventListener(
    "click",
    function (event) {

        if (
            event.target.classList.contains(
                "remove-range"
            )
        ) {

            const ranges =
                rangeList.querySelectorAll(
                    ".sprite-range"
                );


            // Jangan biarkan range pertama
            // ikut terhapus.

            if (ranges.length > 1) {

                event.target
                    .closest(".sprite-range")
                    .remove();

            }

        }

    }
);

// =========================
// CROP BUTTON
// =========================

cropButton.addEventListener(
    "click",
    function () {

        cropStatus.classList.add(
            "hidden"
        );

        cropStatus.classList.remove(
            "error"
        );


        if (!currentImage) {

            showCropError(
                "Silakan upload PNG terlebih dahulu."
            );

            return;
        }


        const selectedSize =
            document.querySelector(
                'input[name="spriteSize"]:checked'
            );


        if (!selectedSize) {

            showCropError(
                "Pilih ukuran sprite terlebih dahulu."
            );

            return;
        }


        const selectedMode =
            document.querySelector(
                'input[name="cropMode"]:checked'
            );


        if (!selectedMode) {

            showCropError(
                "Pilih mode crop terlebih dahulu."
            );

            return;
        }


        const mode =
            selectedMode.value;
customBaseName =
    customFileName.value.trim();

if (!customBaseName) {
    showCropError("Masukkan nama file terlebih dahulu.");
    return;
}

        if (
            mode === "single" ||
            mode === "long"
        ) {

            validateSingleMode(mode);

        }


        if (mode === "multi") {

            validateMultiMode();

        }

    }
);
async function validateSingleMode(mode) {

    const number =
        Number(
            singleSpriteNumber.value
        );


    const selectedSize =
        Number(
            document.querySelector(
                'input[name="spriteSize"]:checked'
            ).value
        );


    const columns =
        currentImage.naturalWidth /
        selectedSize;


    const rows =
        currentImage.naturalHeight /
        selectedSize;


    const total =
        columns * rows;


    if (
        !Number.isInteger(number) ||
        number < 1
    ) {

        showCropError(
            "Masukkan nomor sprite yang valid."
        );

        return;
    }


    if (number > total) {

        showCropError(
            "Sprite " +
            number +
            " tidak tersedia. Sprite terakhir adalah " +
            total +
            "."
        );

        return;
    }


    if (
        mode === "long" &&
        number === total
    ) {

        showCropError(
            "Sprite " +
            number +
            " tidak bisa menjadi Sprite Panjang karena tidak memiliki sprite berikutnya."
        );

        return;
    }


    let canvas;


    if (mode === "long") {

        canvas =
            cropLongSprite(number);

    } else {

        canvas =
            cropSingleSprite(number);

    }


    if (!canvas) {

        showCropError(
            "Gagal melakukan crop sprite."
        );

        return;
    }


    const blob =
        await canvasToPNG(canvas);


    croppedResults = [
    {
        baseName: customBaseName,
        blob: blob,
        spriteNumber: number
    }
];

displayCropResults();

    showCropSuccess(
        mode === "long"
            ? "Sprite " +
              number +
              " + " +
              (number + 1) +
              " berhasil dipotong."
            : "Sprite " +
              number +
              " berhasil dipotong."
    );

}
async function validateMultiMode() {

    const selectedSize =
        Number(
            document.querySelector(
                'input[name="spriteSize"]:checked'
            ).value
        );


    const columns =
        currentImage.naturalWidth /
        selectedSize;

    const rows =
        currentImage.naturalHeight /
        selectedSize;


    const total =
        columns * rows;


    const ranges =
        rangeList.querySelectorAll(
            ".sprite-range"
        );


    croppedResults = [];


    for (
        let i = 0;
        i < ranges.length;
        i++
    ) {

        const start =
            Number(
                ranges[i]
                    .querySelector(".range-start")
                    .value
            );


        const end =
            Number(
                ranges[i]
                    .querySelector(".range-end")
                    .value
            );


        if (
            !Number.isInteger(start) ||
            !Number.isInteger(end)
        ) {

            showCropError(
                "Semua nomor range harus diisi."
            );

            return;
        }


        if (
            start < 1 ||
            end < 1
        ) {

            showCropError(
                "Nomor sprite harus dimulai dari 1."
            );

            return;
        }


        if (start > end) {

            showCropError(
                "Nomor awal tidak boleh lebih besar dari nomor akhir."
            );

            return;
        }


        if (end > total) {

            showCropError(
                "Sprite " +
                end +
                " tidak tersedia. Sprite terakhir adalah " +
                total +
                "."
            );

            return;
        }


        // Crop setiap sprite dalam range

        for (
            let spriteNumber = start;
            spriteNumber <= end;
            spriteNumber++
        ) {

            const canvas =
                cropSingleSprite(
                    spriteNumber
                );


            if (!canvas) {

                showCropError(
                    "Gagal melakukan crop Sprite " +
                    spriteNumber +
                    "."
                );

                return;
            }


            const blob =
                await canvasToPNG(canvas);


            const sequence =
    croppedResults.length + 1;

croppedResults.push({

    baseName:
        customBaseName +
        "_" +
        sequence,

    blob: blob,

    spriteNumber: spriteNumber

});

        }

    }


    if (
        croppedResults.length === 0
    ) {

        showCropError(
            "Tidak ada sprite yang dipilih."
        );

        return;
    }


    displayCropResults();


    showCropSuccess(
        croppedResults.length +
        " sprite berhasil dipotong."
    );

}
function showCropError(message) {

    cropStatus.textContent =
        message;

    cropStatus.classList.remove(
        "hidden"
    );

    cropStatus.classList.add(
        "error"
    );

}
function showCropSuccess(message) {

    cropStatus.textContent =
        message;

    cropStatus.classList.remove(
        "hidden"
    );

    cropStatus.classList.remove(
        "error"
    );

}
function getSpritePosition(spriteNumber) {

    const selectedSize =
        document.querySelector(
            'input[name="spriteSize"]:checked'
        );

    if (!selectedSize) {
        return null;
    }


    const spriteSize =
        Number(selectedSize.value);


    const columns =
        currentImage.naturalWidth /
        spriteSize;


    const index =
        spriteNumber - 1;


    const column =
        index % columns;


    const row =
        Math.floor(index / columns);


    return {
        x: column * spriteSize,
        y: row * spriteSize,
        width: spriteSize,
        height: spriteSize
    };

}
function cropSingleSprite(spriteNumber) {

    const position =
        getSpritePosition(spriteNumber);


    if (!position) {
        return null;
    }


    const canvas =
        document.createElement("canvas");


    canvas.width =
        position.width;

    canvas.height =
        position.height;


    const context =
        canvas.getContext("2d");


    context.imageSmoothingEnabled =
        false;


    context.drawImage(
        currentImage,

        position.x,
        position.y,
        position.width,
        position.height,

        0,
        0,
        position.width,
        position.height
    );


    return canvas;

}
function cropLongSprite(spriteNumber) {

    const first =
        getSpritePosition(spriteNumber);


    const second =
        getSpritePosition(spriteNumber + 1);


    if (!first || !second) {
        return null;
    }


    const canvas =
        document.createElement("canvas");


    canvas.width =
        first.width + second.width;


    canvas.height =
        first.height;


    const context =
        canvas.getContext("2d");


    context.imageSmoothingEnabled =
        false;


    // Sprite pertama
    context.drawImage(
        currentImage,

        first.x,
        first.y,
        first.width,
        first.height,

        0,
        0,
        first.width,
        first.height
    );


    // Sprite kedua
    context.drawImage(
        currentImage,

        second.x,
        second.y,
        second.width,
        second.height,

        first.width,
        0,
        second.width,
        second.height
    );


    return canvas;

}
function canvasToPNG(canvas) {

    return new Promise(function (resolve) {

        canvas.toBlob(
            function (blob) {

                resolve(blob);

            },
            "image/png"
        );

    });

}
function displayCropResults() {

    cropPreviewList.innerHTML = "";

    cropPreview.classList.remove("hidden");


    croppedResults.forEach(function (result) {

        const item =
            document.createElement("div");

        item.className =
            "crop-result-item";


        const image =
            document.createElement("img");


        const name =
            document.createElement("div");

        name.className =
            "crop-result-name";

        name.textContent =
    getScaledFileName(
        result,
        Number(
            document.querySelector(
                'input[name="downloadScale"]:checked'
            ).value
        )
    );


        image.src =
            URL.createObjectURL(
                result.blob
            );


        item.appendChild(image);

        item.appendChild(name);

        cropPreviewList.appendChild(item);

    });

}
function downloadBlob(blob, filename) {

    const url =
        URL.createObjectURL(blob);


    const link =
        document.createElement("a");


    link.href = url;

    link.download = filename;


    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);


    setTimeout(function () {

        URL.revokeObjectURL(url);

    }, 1000);

}
async function downloadCropResults() {

    if (
        !croppedResults ||
        croppedResults.length === 0
    ) {

        showCropError(
            "Belum ada hasil crop untuk didownload."
        );

        return;
    }
const selectedScale =
    document.querySelector(
        'input[name="downloadScale"]:checked'
    );

const scale =
    Number(selectedScale.value);

    downloadCropButton.disabled = true;

    downloadCropButton.textContent =
        "MENYIAPKAN DOWNLOAD...";


    for (
        let i = 0;
        i < croppedResults.length;
        i++
    ) {

        const result =
            croppedResults[i];


        const scaledBlob =
    await scalePNG(
        result.blob,
        scale
    );


const fileName =
    getScaledFileName(
        result,
        scale
    );


downloadBlob(
    scaledBlob,
    fileName
);


        /*
         * Jeda kecil agar browser tidak
         * langsung menerima puluhan
         * download secara bersamaan.
         */

        await new Promise(
            function (resolve) {

                setTimeout(
                    resolve,
                    150
                );

            }
        );

    }


    downloadCropButton.disabled = false;

    downloadCropButton.textContent =
        "DOWNLOAD HASIL";


    showCropSuccess(
        croppedResults.length +
        " file berhasil dikirim untuk download."
    );

}
downloadCropButton.addEventListener(
    "click",
    function () {

        downloadCropResults();

    }
);
function scalePNG(blob, scale) {

    return new Promise(function (resolve) {

        const image =
            new Image();

        const url =
            URL.createObjectURL(blob);


        image.onload = function () {

            const canvas =
                document.createElement("canvas");


            canvas.width =
                image.width * scale;

            canvas.height =
                image.height * scale;


            const context =
                canvas.getContext("2d");


            // Sangat penting untuk pixel art
            context.imageSmoothingEnabled =
                false;


            context.drawImage(
                image,

                0,
                0,
                canvas.width,
                canvas.height
            );


            canvas.toBlob(
                function (scaledBlob) {

                    URL.revokeObjectURL(
                        url
                    );

                    resolve(
                        scaledBlob
                    );

                },
                "image/png"
            );

        };


        image.src = url;

    });

}
function getScaledFileName(result, scale) {

    const selectedSize =
        Number(
            document.querySelector(
                'input[name="spriteSize"]:checked'
            ).value
        );


    const finalHeight =
        selectedSize * scale;


    return (
        result.baseName +
        "_" +
        finalHeight +
        "p.png"
    );

}