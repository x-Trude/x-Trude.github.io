document.addEventListener("DOMContentLoaded", () => {

    const grids = {
        body: document.getElementById("body-grid"),
        bague: document.getElementById("bague-grid"),
		printshit: document.getElementById("printshit-grid")
    };

    const popup = document.getElementById("popup");
    const popupBody = document.getElementById("popup-body");
    const popupClose = document.getElementById("popup-close");

    let currentData = [];


    // ================= CHARGEMENT DU JSON =================

    fetch("printshit-docs.json")
        .then(res => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
        })
        .then(data => {
            currentData = data.products || [];
            renderProducts();
        })
        .catch(err => console.error("Erreur JSON :", err));


    // ================= BOUTONS FLÈCHE =================

    document.querySelectorAll(".cat-toggle").forEach(btn => {
        btn.addEventListener("click", () => {
            const grid = document.getElementById(btn.dataset.target);
            if (!grid) return;

            const open = grid.classList.toggle("open");
            btn.classList.toggle("open", open);
            btn.setAttribute("aria-expanded", open);
        });
    });


    // ================= AFFICHAGE DES CARTES =================

    function renderProducts() {

        Object.values(grids).forEach(grid => {
            if (grid) grid.innerHTML = "";
        });

        currentData.forEach((product, index) => {

            const grid = grids[product.category];
            if (!grid) return;

            const card = document.createElement("div");
            card.className = "cat-card";

            const isVideo = product.thumbnail &&
                product.thumbnail.match(/\.(mp4|webm|ogg)$/i);

            if (isVideo) {
                card.innerHTML = `
                    <video muted autoplay loop playsinline>
                        <source src="${product.thumbnail}">
                    </video>
                    <h3>${product.title}</h3>`;
            } else {
                card.innerHTML = `
                    <img src="${product.thumbnail}" alt="${product.title}" loading="lazy">
                    <h3>${product.title}</h3>`;
            }

            card.addEventListener("click", () => openProduct(index));

            grid.appendChild(card);
        });
    }


    // ================= POPUP =================

    function openProduct(index) {
        renderPopup(index);
        popup.classList.add("open");
    }

    function blockToHTML(block) {
        switch (block.type) {
            case "title":
                return `<h2 style="color:#00ffb3;margin:20px 0 10px;">${block.text}</h2>`;
            case "paragraph":
                return `<p style="color:#ccc;line-height:1.8;">${block.text}</p>`;
            case "image":
                return `<img src="${block.src}" style="width:100%;border-radius:12px;margin:10px 0;">`;
            case "video":
                return `<video controls style="width:100%;border-radius:12px;"><source src="${block.src}"></video>`;
            case "gallery":
                return `
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;">
                        ${(block.images || []).map(src =>
                            `<img src="${src}" style="width:100%;border-radius:8px;">`
                        ).join("")}
                    </div>`;
            case "link":
                return `<a href="${block.url}" target="_blank" style="color:#00ffb3;">${block.text}</a>`;
            default:
                return "";
        }
    }

    function renderPopup(index) {
        const product = currentData[index];
        if (!product) return;

        popupBody.innerHTML = (product.content || [])
            .map(blockToHTML)
            .join("");
    }

    function closePopup() {
        popup.classList.remove("open");
    }

    popupClose?.addEventListener("click", closePopup);

    popup?.addEventListener("click", e => {
        if (e.target === popup) closePopup();
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape") closePopup();
    });

});
