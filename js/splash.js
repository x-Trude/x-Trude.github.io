document.addEventListener("DOMContentLoaded", () => {

    const grid = document.getElementById("products-grid");
    const popup = document.getElementById("popup");
    const popupBody = document.getElementById("popup-body");
    const popupClose = document.getElementById("popup-close");

    let currentData = [];
    let currentIndex = -1;

    // ================= FETCH =================
    fetch("splash-docs.json")
        .then(res => res.json())
        .then(data => {

            console.log("JSON OK :", data);

            currentData = data.products || [];

            renderProducts();
        })
        .catch(err => console.error("JSON error :", err));

    // ================= GRID =================
    function renderProducts() {

        if (!grid) {
            console.error("GRID introuvable");
            return;
        }

        grid.innerHTML = "";

        currentData.forEach((product, index) => {

            const card = document.createElement("div");
            card.className = "product-card";

            const isVideo = product.thumbnail?.match(/\.(mp4|webm|ogg)$/i);

            card.innerHTML = isVideo
                ? `<video muted autoplay loop playsinline>
                        <source src="${product.thumbnail}">
                   </video>
                   <h3>${product.title}</h3>`
                : `<img src="${product.thumbnail}" alt="${product.title}">
                   <h3>${product.title}</h3>`;

            card.addEventListener("click", () => openProduct(index));

            grid.appendChild(card);
        });
    }

    // ================= OPEN =================
    function openProduct(index) {

        currentIndex = index;

        renderPopup();

        popup.classList.add("open");
    }

    // ================= POPUP =================
    function renderPopup() {

        const product = currentData[currentIndex];
        if (!product) return;

        popupBody.innerHTML = "";

        (product.content || []).forEach(block => {

            const el = document.createElement("div");

            if (block.type === "title") {
                el.innerHTML = `<h2 style="color:#00ffb3;margin:20px 0 10px;">${block.text}</h2>`;
            }

            else if (block.type === "paragraph") {
                el.innerHTML = `<p style="color:#ccc;line-height:1.8;">${block.text}</p>`;
            }

            else if (block.type === "image") {
                el.innerHTML = `<img src="${block.src}" style="width:100%;border-radius:12px;margin:10px 0;">`;
            }

            else if (block.type === "video") {
                el.innerHTML = `
                    <video controls style="width:100%;border-radius:12px;">
                        <source src="${block.src}">
                    </video>
                `;
            }

            else if (block.type === "gallery") {
                el.innerHTML = `
                    <div style="display:grid;grid-template-columns: repeat(2, 1fr);gap:10px;">
                        ${(block.images || []).map(img =>
                            `<img src="${img}" style="width:100%;border-radius:8px;">`
                        ).join("")}
                    </div>
                `;
            }

            else if (block.type === "link") {
                el.innerHTML = `
                    <a href="${block.url}" target="_blank" style="color:#00ffb3;">
                        ${block.text}
                    </a>
                `;
            }

            popupBody.appendChild(el);
        });
    }

    // ================= CLOSE =================
    function closePopup() {
        popup.classList.remove("open");
    }

    popupClose?.addEventListener("click", closePopup);

    popup?.addEventListener("click", (e) => {
        if (e.target === popup) closePopup();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closePopup();
    });

});