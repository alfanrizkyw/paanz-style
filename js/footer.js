// footer.js
// 專門負責在全站生成統一樣式的底部版權宣告與按鈕
document.addEventListener("DOMContentLoaded", () => {
    const footer = document.querySelector('footer');
    if (footer) {
        footer.innerHTML = `
            <style>
                .global-footer-container {
                    text-align: center;
                    padding: 20px 10px; 
                    color: #ffffff; /* 預設全站底色為白色 */
                    font-family: 'Comfortaa', sans-serif;
                    font-size: 0.9rem;
                    letter-spacing: 0.5px;
                }
                .footer-pipe {
                    margin: 0 8px;
                    opacity: 0.7; 
                }
                
                /* ✨ 全新加入：統一管理按鈕樣式，拒絕 inline-style 打架 */
                .footer-btn {
                    cursor: pointer;
                    color: inherit; 
                    text-decoration: none;
                    transition: color 0.3s;
                }
                
                /* ✨ 全新加入：統一管理按鈕樣式，拒絕 inline-style 打架 */
                .footer-btn {
                    cursor: pointer;
                    color: inherit; 
                    text-decoration: none;
                    transition: color 0.3s;
                }
                
                /* ✨ 終極除錯：只允許「有真實滑鼠」的設備觸發 Hover，徹底消滅手機版幽靈卡色！ */
                @media (hover: hover) {
                    .footer-btn:hover {
                        color: #dfc28c !important; 
                    }
                }

                @media (max-width: 480px) {
                    .global-footer-container {
                        font-size: 0.75rem; 
                        line-height: 2;     
                    }
                    .footer-copyright {
                        display: block;     
                    }
                    .footer-pipe.hide-on-mobile {
                        display: none;      
                    }
                }
            </style>
            
            <div class="global-footer-container">
                <span class="footer-copyright">@2026 PAANZ STYLE Copyright</span>
                <span class="footer-pipe hide-on-mobile">|</span>
                
                <span id="legal-btn" class="footer-btn">Legal</span>
                      
                <span class="footer-pipe">|</span>
                
                <span id="awards-btn" class="footer-btn">AWARDS</span>
            </div>
        `;
    }
});