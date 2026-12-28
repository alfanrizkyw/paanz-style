document.addEventListener("DOMContentLoaded", function() {
    const head = document.head;

    // 🔥 品牌通用版：拿掉 NFT 與特定描述
    const metaTags = [
        { name: "viewport", content: "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" },
        { name: "description", content: "Explore the innovative universe of PAANZ STYLE - a creative hub for interactive web games, digital art, and unique 3D experiences." },
        { name: "keywords", content: "PAANZ STYLE, Web Games, Interactive Art, 3D Experience, Creative Coding" },
        { property: "og:title", content: "PAANZ STYLE | Interactive Web Universe" },
        { property: "og:type", content: "website" },
        { property: "og:url", content: "https://www.myshaky.com/" },
        { property: "og:description", content: "Step into the PAANZ STYLE universe. Discover a collection of high-quality, interactive web games and digital creativity." },
        { property: "og:site_name", content: "PAANZ STYLE" },
        { property: "og:image", content: "https://www.myshaky.com/img/3061.gif" }, // 通用的品牌圖
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:site", content: "@PaanzStyle" },
        { name: "twitter:title", content: "PAANZ STYLE" }
    ];

    metaTags.forEach(tagInfo => {
        // 防呆機制：如果 HTML 裡面已經有寫特定的標籤，JS 就不重複插入
        const attr = tagInfo.name ? `name="${tagInfo.name}"` : `property="${tagInfo.property}"`;
        if (!head.querySelector(`meta[${attr}]`)) {
            const meta = document.createElement('meta');
            for (let key in tagInfo) {
                meta.setAttribute(key, tagInfo[key]);
            }
            head.appendChild(meta);
        }
    });
});