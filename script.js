/* ---------------------------------------------------------------------- */
/* file: script.js (V4.0 進階 Mocking API 版) */
/* 網站邏輯：表單處理、驗證與模擬 API 呼叫 */
/* ---------------------------------------------------------------------- */

// *** URL 驗證函數：檢查網址是否有效 (需包含 http/https) ***
function isValidUrl(string) {
    try {
        const url = new URL(string);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch (e) {
        return false;
    }
}

// *** [新增] 模擬後端 API 服務 (Mocking Service) ***
// 模擬實際的 fetch 請求，並根據網址內容隨機返回不同的狀態碼和數據
function mockBackendApi(url, endpoint) {
    return new Promise((resolve, reject) => {
        // 模擬網路延遲
        setTimeout(() => {
            const domain = new URL(url).hostname;
            let status;
            let data;
            
            // 1. 模擬 API 錯誤狀態 (隨機 15% 機率發生伺服器錯誤)
            if (Math.random() < 0.15) {
                status = 500;
                data = { error: "伺服器忙碌或 API 引擎崩潰。", code: status };
                console.warn(`[Mock API] Endpoint: ${endpoint}, 模擬狀態碼: ${status}`);
                return reject({ status, data });
            }
            
            // 2. 模擬通報/掃描結果
            if (endpoint === 'scan') {
                // 模擬特定域名 (例如: .com.tw) 導致 400 Client Error
                if (domain.includes('client-error.com')) {
                    status = 400;
                    data = { error: "客戶端數據格式錯誤或網址黑名單。", code: status };
                    console.warn(`[Mock API] Endpoint: ${endpoint}, 模擬狀態碼: ${status}`);
                    return reject({ status, data });
                }

                // 模擬安全或危險結果 (70% 安全，30% 危險)
                const isScam = Math.random() < 0.3;
                status = 200;
                data = {
                    status: isScam ? 'Danger' : 'Safe',
                    detail: isScam ? '高風險：網址與已知詐騙特徵高度吻合。' : '低風險：未檢測到明顯詐騙特徵。',
                    risk_score: isScam ? Math.floor(Math.random() * 50) + 50 : Math.floor(Math.random() * 50)
                };
            } else if (endpoint === 'report') {
                // 模擬通報成功
                status = 200;
                data = { message: "通報成功提交，感謝您的貢獻。", report_id: Date.now() };
            }

            console.info(`[Mock API] Endpoint: ${endpoint}, 模擬狀態碼: ${status}`);
            resolve({ status, data });

        }, 1500); // 模擬 1.5 秒的 API 延遲
    });
}


document.addEventListener('DOMContentLoaded', () => {
    // --- 1. 通報表單處理邏輯 (reportForm) ---
    const reportForm = document.getElementById('reportForm');
    const messageDisplay = document.getElementById('message');

    reportForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const linkValue = document.getElementById('link').value;
        const detailsValue = document.getElementById('details').value;
        const contactValue = document.getElementById('contact').value;
        
        // 1. 驗證點
        if (!isValidUrl(linkValue)) {
            messageDisplay.textContent = '❌ 錯誤：請輸入有效的可疑網址 (需包含 http:// 或 https://)。';
            messageDisplay.style.color = '#f44336';
            messageDisplay.style.display = 'block';
            setTimeout(() => { messageDisplay.style.display = 'none'; }, 5000);
            return;
        }

        const formData = {
            link: linkValue,
            details: detailsValue,
            contact: contact: contactValue.length > 0 ? contactValue : 'N/A' // 處理可選欄位
        };

        // UI 顯示「提交中」狀態
        messageDisplay.textContent = '<i class="fa-solid fa-cloud-arrow-up fa-spin"></i> 資料提交中...';
        messageDisplay.style.color = '#64B5F6';
        messageDisplay.style.backgroundColor = 'transparent';
        messageDisplay.style.display = 'block';


        // 2. 模擬 API 呼叫 (未來替換為 fetch('YOUR_REPORT_API', ...))
        mockBackendApi(linkValue, 'report')
            .then(response => {
                // 處理 200 成功回應
                console.log('通報成功回應:', response.data);
                messageDisplay.textContent = `✅ 通報提交成功！ID: ${response.data.report_id}`;
                messageDisplay.style.color = '#4CAF50';
                reportForm.reset();
            })
            .catch(error => {
                // 處理 4xx/5xx 錯誤回應
                console.error('通報 API 錯誤:', error);
                
                let errorMessage;
                if (error.status === 500) {
                    errorMessage = '系統錯誤：伺服器暫時無法處理您的通報。';
                } else if (error.status === 400) {
                    errorMessage = `提交錯誤：${error.data.error || '數據格式無效。'}`;
                } else {
                    errorMessage = '連線失敗或未知錯誤。';
                }

                messageDisplay.textContent = `🚨 ${errorMessage}`;
                messageDisplay.style.color = '#f44336';
            })
            .finally(() => {
                // 無論成功或失敗，3秒後隱藏訊息
                setTimeout(() => {
                    messageDisplay.style.display = 'none';
                }, 3000);
            });
    });
    
    // --- 2. 詐騙掃描處理邏輯 (scanForm) ---
    const scanForm = document.getElementById('scanForm');
    const scanResult = document.getElementById('scan_result');

    scanForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const urlToScan = document.getElementById('url_to_scan').value;

        // 1. 驗證點
        if (!isValidUrl(urlToScan)) {
            scanResult.style.display = 'block';
            scanResult.style.backgroundColor = '#f44336';
            scanResult.style.color = 'white';
            scanResult.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> 錯誤：請輸入有效的網址 (需包含 http:// 或 https://)。';
            
            setTimeout(() => { scanResult.style.display = 'none'; }, 5000);
            return;
        }
        
        // 2. UI 顯示「掃描中」狀態
        console.log('--- [程式夥伴] 模擬詐騙掃描請求 ---');
        
        scanResult.style.display = 'block';
        scanResult.style.backgroundColor = '#FFC107'; // 黃色
        scanResult.style.color = '#333';
        scanResult.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 掃描中... 請稍候 <i class="fa-solid fa-spinner fa-spin"></i>'; 

        // 3. 模擬 API 呼叫 (未來替換為 fetch('YOUR_SCAN_API', ...))
        mockBackendApi(urlToScan, 'scan')
            .then(response => {
                // 處理 200 成功回應
                const scanData = response.data;
                console.log('掃描結果:', scanData);
                
                // 根據結果更新 UI
                if (scanData.status === 'Danger') {
                    scanResult.style.backgroundColor = '#f44336'; // 紅色
                    scanResult.style.color = 'white';
                    scanResult.innerHTML = `<i class="fa-solid fa-hand-point-up"></i> **詐騙警報！** (風險值: ${scanData.risk_score} / ${scanData.detail})`;
                } else {
                    scanResult.style.backgroundColor = '#4CAF50'; // 綠色
                    scanResult.style.color = 'white';
                    scanResult.innerHTML = `<i class="fa-solid fa-circle-check"></i> **安全確認！** (風險值: ${scanData.risk_score} / ${scanData.detail})`;
                }
            })
            .catch(error => {
                // 處理 4xx/5xx 錯誤回應
                console.error('掃描 API 錯誤:', error);

                let errorMessage;
                if (error.status === 500) {
                    errorMessage = '伺服器錯誤：掃描引擎目前離線。';
                } else if (error.status === 400) {
                    // 故意模擬特定 client-error.com 網址會觸發此錯誤
                    errorMessage = `請求錯誤：${error.data.error || '網址格式或內容無效。'}`;
                } else {
                    errorMessage = '連線失敗或未知錯誤。';
                }

                scanResult.style.backgroundColor = '#757575'; // 灰色
                scanResult.style.color = 'white';
                scanResult.innerHTML = `<i class="fa-solid fa-exclamation-triangle"></i> **掃描失敗：** ${errorMessage}`;
            })
            .finally(() => {
                // 無論結果如何，都設定一個較長的定時器來重設提示
                setTimeout(() => {
                    scanResult.innerHTML = '[掃描完成。請輸入新網址進行掃描]';
                    scanResult.style.backgroundColor = '#21374a';
                    scanResult.style.color = '#f0f0f0';
                }, 30000);
            });

        scanForm.reset();
    });
});