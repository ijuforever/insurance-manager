// 主應用程式邏輯
class InsurancePolicyApp {
    constructor() {
        this.currentPage = "dashboard";
        this.currentEditingPolicy = null;
        this.currentStep = 1;
        this.maxStep = 3;
        this.selectedCoverageItems = new Map(); // 使用Map來追蹤選中的保障項目
        this.beneficiaryCount = 0;

        this.init();
    }

    init() {
        // 等待DOM加載完成
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", () =>
                this.setupApp(),
            );
        } else {
            this.setupApp();
        }
    }

    setupApp() {
        console.log("初始化保單管理系統...");

        // 初始化頁面
        this.showPage("dashboard");
        this.loadDashboardData();
        this.loadSavedPersons();
        this.setupEventListeners();

        console.log("系統初始化完成");
    }

    // 設置事件監聽器
    setupEventListeners() {
        // 表單提交事件
        const policyForm = document.getElementById("policy-form");
        if (policyForm) {
            policyForm.addEventListener("submit", (e) => {
                e.preventDefault();
                this.submitPolicy();
            });
        }

        // 鍵盤事件
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                this.closePolicyModal();
                this.closePolicyDetailModal();
            }
        });

        // 點擊模態窗口外部關閉
        document.addEventListener("click", (e) => {
            if (e.target.classList.contains("modal")) {
                this.closePolicyModal();
                this.closePolicyDetailModal();
            }
        });
    }

    // 頁面導航
    showPage(pageId) {
        console.log("切換到頁面:", pageId);

        // 隱藏所有頁面
        document.querySelectorAll(".page").forEach((page) => {
            page.classList.remove("active");
        });

        // 顯示目標頁面
        const targetPage = document.getElementById(`${pageId}-page`);
        if (targetPage) {
            targetPage.classList.add("active");
        }

        // 更新導航按鈕狀態
        document.querySelectorAll(".nav-btn").forEach((btn) => {
            btn.classList.remove("active");
        });

        const activeBtn = document.querySelector(
            `[onclick="showPage('${pageId}')"]`,
        );
        if (activeBtn) {
            activeBtn.classList.add("active");
        }

        this.currentPage = pageId;

        // 載入對應頁面數據
        switch (pageId) {
            case "dashboard":
                this.loadDashboardData();
                break;
            case "policies":
                this.loadPoliciesData();
                break;
            case "summary":
                this.loadSummaryData();
                break;
        }
    }

    // 載入儀表板數據
    loadDashboardData() {
        try {
            const stats = dataManager.getDashboardStats();

            document.getElementById("total-policies").textContent =
                stats.totalPolicies;
            document.getElementById("total-coverage").textContent =
                dataManager.formatCurrency(stats.totalCoverage);
            document.getElementById("active-policies").textContent =
                stats.activePolicies;
            document.getElementById("expiring-soon").textContent =
                stats.expiringSoon;

            console.log("儀表板數據載入完成:", stats);
        } catch (error) {
            console.error("載入儀表板數據失敗:", error);
            this.showMessage("載入儀表板數據失敗", "error");
        }
    }

    // 載入保單列表數據
    loadPoliciesData() {
        try {
            const policies = dataManager.getAllPolicies();
            const container = document.getElementById("policies-list");

            if (!container) return;

            if (policies.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-file-contract"></i>
                        <h3>尚無保單資料</h3>
                        <p>點擊「新增保單」開始建立您的第一個保單</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = policies
                .map((policy) => this.createPolicyCard(policy))
                .join("");
            console.log("保單列表載入完成，共", policies.length, "張保單");
        } catch (error) {
            console.error("載入保單列表失敗:", error);
            this.showMessage("載入保單列表失敗", "error");
        }
    }

    // 創建保單卡片HTML
    createPolicyCard(policy) {
        const status = this.getPolicyStatus(policy);
        const statusClass = status
            .toLowerCase()
            .replace("有效", "active")
            .replace("已過期", "expired")
            .replace("待生效", "pending");

        return `
            <div class="policy-card" onclick="showPolicyDetail('${policy.id}')">
                <div class="policy-header">
                    <div>
                        <div class="policy-title">${policy.policyName}</div>
                        <div class="policy-company">${policy.company}</div>
                    </div>
                    <div class="policy-status">
                        <span class="status-badge status-${statusClass}">${status}</span>
                        <span class="status-badge">${policy.contractType === "main" ? "主約" : "附約"}</span>
                    </div>
                </div>
                <div class="policy-details">
                    <div class="detail-item">
                        <div class="detail-label">保單號碼</div>
                        <div class="detail-value">${policy.policyNumber}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">保障金額</div>
                        <div class="detail-value">${dataManager.formatCurrency(policy.coverageAmount)}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">年繳保費</div>
                        <div class="detail-value">${dataManager.formatCurrency(policy.annualPremium)}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">生效日期</div>
                        <div class="detail-value">${dataManager.formatDate(policy.effectiveDate)}</div>
                    </div>
                </div>
            </div>
        `;
    }

    // 獲取保單狀態
    getPolicyStatus(policy) {
        const now = new Date();
        const effectiveDate = new Date(policy.effectiveDate);
        const coverageEndDate = dataManager.calculateCoverageEndDate(policy);

        if (now < effectiveDate) {
            return "待生效";
        } else if (!coverageEndDate || now <= coverageEndDate) {
            return "有效";
        } else {
            return "已過期";
        }
    }

    // 載入統計摘要數據
    loadSummaryData() {
        try {
            const summary = dataManager.getCoverageSummary();

            // 更新保障類型分布
            const distributionContainer = document.getElementById(
                "coverage-distribution",
            );
            if (distributionContainer) {
                if (Object.keys(summary).length === 0) {
                    distributionContainer.innerHTML = "<p>暫無保障數據</p>";
                } else {
                    const chartHtml = Object.entries(summary)
                        .map(
                            ([category, data]) => `
                        <div class="stats-item">
                            <span class="stats-label">${category}</span>
                            <span class="stats-value">${data.count} 項</span>
                        </div>
                    `,
                        )
                        .join("");
                    distributionContainer.innerHTML = chartHtml;
                }
            }

            // 更新年繳保費統計
            const premiumContainer = document.getElementById("premium-stats");
            if (premiumContainer) {
                const policies = dataManager.getAllPolicies();
                if (policies.length === 0) {
                    premiumContainer.innerHTML = "<p>暫無保費數據</p>";
                } else {
                    const totalPremium = policies.reduce(
                        (sum, policy) => sum + (policy.annualPremium || 0),
                        0,
                    );
                    const avgPremium = totalPremium / policies.length;
                    const maxPremium = Math.max(
                        ...policies.map((p) => p.annualPremium || 0),
                    );
                    const minPremium = Math.min(
                        ...policies.map((p) => p.annualPremium || 0),
                    );

                    premiumContainer.innerHTML = `
                        <div class="stats-item">
                            <span class="stats-label">總年繳保費</span>
                            <span class="stats-value">${dataManager.formatCurrency(totalPremium)}</span>
                        </div>
                        <div class="stats-item">
                            <span class="stats-label">平均保費</span>
                            <span class="stats-value">${dataManager.formatCurrency(avgPremium)}</span>
                        </div>
                        <div class="stats-item">
                            <span class="stats-label">最高保費</span>
                            <span class="stats-value">${dataManager.formatCurrency(maxPremium)}</span>
                        </div>
                        <div class="stats-item">
                            <span class="stats-label">最低保費</span>
                            <span class="stats-value">${dataManager.formatCurrency(minPremium)}</span>
                        </div>
                    `;
                }
            }

            console.log("統計摘要載入完成");
        } catch (error) {
            console.error("載入統計摘要失敗:", error);
            this.showMessage("載入統計摘要失敗", "error");
        }
    }

    // 載入已保存的人員列表
    loadSavedPersons() {
        try {
            const persons = dataManager.getAllSavedPersons();
            const select = document.getElementById("savedPersons");

            if (select) {
                select.innerHTML = '<option value="">選擇已儲存的人員</option>';
                persons.forEach((person) => {
                    const option = document.createElement("option");
                    option.value = person.id;
                    option.textContent = `${person.name} (${person.idNumber || "無身分證字號"})`;
                    select.appendChild(option);
                });
            }
        } catch (error) {
            console.error("載入已保存人員失敗:", error);
        }
    }

    // 載入主約選項
    loadMainPolicyOptions() {
        try {
            const mainPolicies = dataManager.getMainPolicies();
            const select = document.getElementById("linkedMainPolicy");

            if (select) {
                select.innerHTML = '<option value="">請選擇主約保單</option>';
                mainPolicies.forEach((policy) => {
                    // 如果是編輯模式，不要包含自己
                    if (
                        this.currentEditingPolicy &&
                        policy.id === this.currentEditingPolicy.id
                    ) {
                        return;
                    }

                    const option = document.createElement("option");
                    option.value = policy.id;
                    option.textContent = `${policy.policyName} (${policy.policyNumber})`;
                    select.appendChild(option);
                });
            }
        } catch (error) {
            console.error("載入主約選項失敗:", error);
        }
    }

    // 顯示保單表單
    showPolicyForm(policyId = null) {
        console.log("顯示保單表單，編輯ID:", policyId);

        this.currentEditingPolicy = policyId
            ? dataManager.getPolicyById(policyId)
            : null;
        this.currentStep = 1;

        // 設置模態窗口標題
        const modalTitle = document.getElementById("modal-title");
        if (modalTitle) {
            modalTitle.textContent = this.currentEditingPolicy
                ? "編輯保單"
                : "新增保單";
        }

        // 重置表單
        this.resetForm();

        // 如果是編輯模式，載入數據
        if (this.currentEditingPolicy) {
            this.loadPolicyDataToForm(this.currentEditingPolicy);
        }

        // 顯示模態窗口
        this.showModal("policy-modal");

        // 更新步驟顯示
        this.updateStepDisplay();

        // 載入主約選項（如果是附約）
        this.loadMainPolicyOptions();
    }

    // 載入保單數據到表單
    loadPolicyDataToForm(policy) {
        try {
            console.log("載入保單數據到表單:", policy);

            // 基本資訊
            this.setFormValue("company", policy.company);
            this.setFormValue("policyName", policy.policyName);
            this.setFormValue("policyNumber", policy.policyNumber);
            this.setFormValue("contractType", policy.contractType);
            this.setFormValue("linkedMainPolicy", policy.linkedMainPolicyId);
            this.setFormValue("effectiveDate", policy.effectiveDate);
            this.setFormValue("agentName", policy.agentName);
            this.setFormValue("coverageAmount", policy.coverageAmount);
            this.setFormValue("annualPremium", policy.annualPremium);
            this.setFormValue("paymentFrequency", policy.paymentFrequency);
            this.setFormValue("paymentPeriod", policy.paymentPeriod);
            this.setFormValue("coveragePeriodType", policy.coveragePeriodType);
            this.setFormValue(
                "coveragePeriodValue",
                policy.coveragePeriodValue,
            );

            // 被保險人資訊
            this.setFormValue("insuredName", policy.insuredName);
            this.setFormValue("insuredIdNumber", policy.insuredIdNumber);
            this.setFormValue("insuredBirthday", policy.insuredBirthday);
            this.setFormValue("insuredGender", policy.insuredGender);
            this.setFormValue("insuredPhone", policy.insuredPhone);
            this.setFormValue("insuredAddress", policy.insuredAddress);
            this.setFormValue("proposerName", policy.proposerName);

            // 處理契約類型和保障期間類型的依賴欄位
            this.toggleMainPolicy();
            this.toggleCoveragePeriod();

            // 載入受益人資料
            if (policy.beneficiaries) {
                this.loadBeneficiariesToForm(policy.beneficiaries);
            }

            // 載入保障項目
            if (policy.coverageItems) {
                this.loadCoverageItemsToForm(policy.coverageItems);
            }

            console.log("保單數據載入完成");
        } catch (error) {
            console.error("載入保單數據失敗:", error);
            this.showMessage("載入保單數據失敗", "error");
        }
    }

    // 設置表單欄位值
    setFormValue(fieldName, value) {
        const field =
            document.getElementById(fieldName) ||
            document.querySelector(`[name="${fieldName}"]`);
        if (field && value !== undefined && value !== null) {
            field.value = value;
        }
    }

    // 載入受益人到表單
    loadBeneficiariesToForm(beneficiaries) {
        try {
            if (beneficiaries.type) {
                const typeRadio = document.querySelector(
                    `input[name="beneficiaryType"][value="${beneficiaries.type}"]`,
                );
                if (typeRadio) {
                    typeRadio.checked = true;
                }
            }

            if (beneficiaries.list && Array.isArray(beneficiaries.list)) {
                // 清空現有受益人
                this.beneficiaryCount = 0;
                const container = document.getElementById("beneficiaries-list");
                if (container) {
                    container.innerHTML = "";
                }

                // 添加每個受益人
                beneficiaries.list.forEach((beneficiary) => {
                    this.addBeneficiary(beneficiary);
                });
            }

            this.updateBeneficiaryType();
        } catch (error) {
            console.error("載入受益人資料失敗:", error);
        }
    }

    // 載入保障項目到表單
    loadCoverageItemsToForm(coverageItems) {
        try {
            // 清空現有選擇
            this.selectedCoverageItems.clear();

            // 清空所有輸入框
            document
                .querySelectorAll('.coverage-item input[type="number"]')
                .forEach((input) => {
                    input.value = "";
                });

            // 載入每個保障項目
            if (Array.isArray(coverageItems)) {
                coverageItems.forEach((item) => {
                    this.selectedCoverageItems.set(
                        `${item.category}_${item.name}`,
                        {
                            category: item.category,
                            name: item.name,
                            amount: item.amount,
                            unit: item.unit,
                        },
                    );

                    // 設置對應的輸入框值
                    const input = document.querySelector(
                        `input[data-category="${item.category}"][data-item="${item.name}"]`,
                    );
                    if (input) {
                        input.value = item.amount;
                    }
                });
            }

            // 更新摘要顯示
            this.updateCoverageSummary();
            this.updateCategoryCounters();
        } catch (error) {
            console.error("載入保障項目失敗:", error);
        }
    }

    // 重置表單
    resetForm() {
        const form = document.getElementById("policy-form");
        if (form) {
            form.reset();
        }

        // 重置步驟
        this.currentStep = 1;

        // 重置受益人
        this.beneficiaryCount = 0;
        const beneficiariesContainer =
            document.getElementById("beneficiaries-list");
        if (beneficiariesContainer) {
            beneficiariesContainer.innerHTML = "";
        }

        // 重置保障項目
        this.selectedCoverageItems.clear();

        // 重置所有保障項目輸入框
        document
            .querySelectorAll('.coverage-item input[type="number"]')
            .forEach((input) => {
                input.value = "";
            });

        // 重置分類展開狀態
        document.querySelectorAll(".template-category").forEach((category) => {
            category.classList.remove("expanded");
        });

        // 添加默認受益人
        this.addBeneficiary();

        // 更新顯示
        this.updateCoverageSummary();
        this.updateCategoryCounters();
    }

    // 步驟導航
    nextStep() {
        if (this.currentStep < this.maxStep) {
            // 驗證當前步驟
            if (this.validateCurrentStep()) {
                this.currentStep++;
                this.updateStepDisplay();
            }
        }
    }

    prevStep() {
        if (this.currentStep > 1) {
            this.currentStep--;
            this.updateStepDisplay();
        }
    }

    // 更新步驟顯示
    updateStepDisplay() {
        // 更新步驟指示器
        document.querySelectorAll(".step").forEach((step, index) => {
            const stepNumber = index + 1;
            step.classList.remove("active", "completed");

            if (stepNumber === this.currentStep) {
                step.classList.add("active");
            } else if (stepNumber < this.currentStep) {
                step.classList.add("completed");
            }
        });

        // 更新表單步驟顯示
        document.querySelectorAll(".form-step").forEach((step, index) => {
            const stepNumber = index + 1;
            step.classList.remove("active");

            if (stepNumber === this.currentStep) {
                step.classList.add("active");
            }
        });

        // 更新按鈕狀態
        const prevBtn = document.getElementById("prev-btn");
        const nextBtn = document.getElementById("next-btn");
        const submitBtn = document.getElementById("submit-btn");

        if (prevBtn)
            prevBtn.style.display =
                this.currentStep > 1 ? "inline-flex" : "none";
        if (nextBtn)
            nextBtn.style.display =
                this.currentStep < this.maxStep ? "inline-flex" : "none";
        if (submitBtn)
            submitBtn.style.display =
                this.currentStep === this.maxStep ? "inline-flex" : "none";
    }

    // 驗證當前步驟
    validateCurrentStep() {
        switch (this.currentStep) {
            case 1:
                return this.validateBasicInfo();
            case 2:
                return this.validateBeneficiaries();
            case 3:
                return true; // 保障項目為選填
            default:
                return true;
        }
    }

    // 驗證基本資訊
    validateBasicInfo() {
        const requiredFields = [
            "company",
            "policyName",
            "policyNumber",
            "coverageAmount",
            "annualPremium",
            "effectiveDate",
            "insuredName",
            "insuredBirthday",
            "proposerName",
        ];

        const missing = requiredFields.filter((field) => {
            const element = document.getElementById(field);
            return !element || !element.value.trim();
        });

        if (missing.length > 0) {
            this.showMessage(`請填寫必填欄位: ${missing.join(", ")}`, "error");
            return false;
        }

        // 驗證附約必須選擇主約
        const contractType = document.getElementById("contractType").value;
        if (contractType === "rider") {
            const linkedMainPolicy =
                document.getElementById("linkedMainPolicy").value;
            if (!linkedMainPolicy) {
                this.showMessage("附約必須選擇關聯的主約保單", "error");
                return false;
            }
        }

        return true;
    }

    // 驗證受益人
    validateBeneficiaries() {
        const beneficiaries = this.getBeneficiariesData();

        if (!beneficiaries.list || beneficiaries.list.length === 0) {
            this.showMessage("請至少添加一位受益人", "error");
            return false;
        }

        // 檢查受益人姓名
        for (let i = 0; i < beneficiaries.list.length; i++) {
            if (!beneficiaries.list[i].name.trim()) {
                this.showMessage(`請填寫第 ${i + 1} 位受益人姓名`, "error");
                return false;
            }
        }

        // 檢查百分比總和（均分制除外）
        if (beneficiaries.type === "priority") {
            const totalPercentage = beneficiaries.list.reduce(
                (sum, b) => sum + (b.percentage || 0),
                0,
            );
            if (totalPercentage !== 100) {
                this.showMessage("受益人比例總和必須等於100%", "error");
                return false;
            }
        }

        return true;
    }

    // 顯示模態窗口
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add("active");
            document.body.style.overflow = "hidden";
        }
    }

    // 關閉保單表單模態窗口
    closePolicyModal() {
        const modal = document.getElementById("policy-modal");
        if (modal) {
            modal.classList.remove("active");
            document.body.style.overflow = "auto";
        }
        this.currentEditingPolicy = null;
    }

    // 關閉保單詳情模態窗口
    closePolicyDetailModal() {
        const modal = document.getElementById("policy-detail-modal");
        if (modal) {
            modal.classList.remove("active");
            document.body.style.overflow = "auto";
        }
    }

    // 顯示消息
    showMessage(message, type = "info") {
        // 創建消息元素
        const messageEl = document.createElement("div");
        messageEl.className = `${type}-message`;
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            z-index: 10000;
            max-width: 400px;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(messageEl);

        // 3秒後自動移除
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.style.animation = "slideOutRight 0.3s ease";
                setTimeout(() => {
                    if (messageEl.parentNode) {
                        messageEl.parentNode.removeChild(messageEl);
                    }
                }, 300);
            }
        }, 3000);

        console.log(`${type.toUpperCase()}: ${message}`);
    }

    // 提交保單
    submitPolicy() {
        try {
            console.log("=== 開始提交保單 ===");

            // 收集表單數據
            const formData = this.collectFormData();
            console.log("收集到的表單數據:", formData);

            // 驗證數據
            const validation = dataManager.validatePolicyData(formData);
            if (!validation.valid) {
                this.showMessage(validation.message, "error");
                return;
            }

            // 保存數據
            const success = dataManager.savePolicy(formData);

            if (success) {
                const action = this.currentEditingPolicy ? "更新" : "新增";
                this.showMessage(`保單${action}成功`, "success");

                // 關閉模態窗口
                this.closePolicyModal();

                // 刷新相關頁面數據
                this.loadDashboardData();
                this.loadPoliciesData();

                // 如果當前在保單頁面，切換過去
                if (this.currentPage !== "policies") {
                    this.showPage("policies");
                }

                console.log("保單提交成功");
            } else {
                throw new Error("保存數據失敗");
            }
        } catch (error) {
            console.error("提交保單失敗:", error);
            this.showMessage("保單保存失敗，請稍後再試", "error");
        }
    }

    // 收集表單數據
    collectFormData() {
        const formData = {
            // 如果是編輯模式，保留原有ID
            id: this.currentEditingPolicy
                ? this.currentEditingPolicy.id
                : undefined,

            // 基本資訊
            company: this.getFormValue("company"),
            policyName: this.getFormValue("policyName"),
            policyNumber: this.getFormValue("policyNumber"),
            contractType: this.getFormValue("contractType"),
            linkedMainPolicyId: this.getFormValue("linkedMainPolicy") || null,
            effectiveDate: this.getFormValue("effectiveDate"),
            agentName: this.getFormValue("agentName"),
            coverageAmount:
                parseFloat(this.getFormValue("coverageAmount")) || 0,
            annualPremium: parseFloat(this.getFormValue("annualPremium")) || 0,
            paymentFrequency: this.getFormValue("paymentFrequency"),
            paymentPeriod: this.getFormValue("paymentPeriod"),
            coveragePeriodType: this.getFormValue("coveragePeriodType"),
            coveragePeriodValue: this.getFormValue("coveragePeriodValue")
                ? parseInt(this.getFormValue("coveragePeriodValue"))
                : null,

            // 被保險人資訊
            insuredName: this.getFormValue("insuredName"),
            insuredIdNumber: this.getFormValue("insuredIdNumber"),
            insuredBirthday: this.getFormValue("insuredBirthday"),
            insuredGender: this.getFormValue("insuredGender"),
            insuredPhone: this.getFormValue("insuredPhone"),
            insuredAddress: this.getFormValue("insuredAddress"),
            proposerName: this.getFormValue("proposerName"),

            // 受益人資訊
            beneficiaries: this.getBeneficiariesData(),

            // 保障項目
            coverageItems: this.getCoverageItemsData(),
        };

        return formData;
    }

    // 獲取表單欄位值
    getFormValue(fieldName) {
        const field = document.getElementById(fieldName);
        return field ? field.value.trim() : "";
    }

    // 獲取受益人數據
    getBeneficiariesData() {
        const type = document.querySelector(
            'input[name="beneficiaryType"]:checked',
        ).value;
        const beneficiaries = [];

        document
            .querySelectorAll(".beneficiary-item")
            .forEach((item, index) => {
                const name = item
                    .querySelector('[name^="beneficiary_name"]')
                    .value.trim();
                const relationship = item
                    .querySelector('[name^="beneficiary_relationship"]')
                    .value.trim();
                const percentage =
                    parseInt(
                        item.querySelector('[name^="beneficiary_percentage"]')
                            .value,
                    ) || 0;
                const priority =
                    parseInt(
                        item.querySelector('[name^="beneficiary_priority"]')
                            .value,
                    ) || index + 1;
                const idNumber = item
                    .querySelector('[name^="beneficiary_idNumber"]')
                    .value.trim();

                if (name) {
                    beneficiaries.push({
                        name,
                        relationship,
                        percentage,
                        priority,
                        idNumber,
                    });
                }
            });

        return {
            type,
            list: beneficiaries,
        };
    }

    // 獲取保障項目數據
    getCoverageItemsData() {
        const coverageItems = [];

        this.selectedCoverageItems.forEach((item, key) => {
            if (item.amount && item.amount > 0) {
                coverageItems.push({
                    category: item.category,
                    name: item.name,
                    amount: item.amount,
                    unit: item.unit,
                });
            }
        });

        return coverageItems;
    }

    // 更新保障摘要
    updateCoverageSummary() {
        const summaryContainer = document.getElementById("coverage-summary");
        if (!summaryContainer) return;

        if (this.selectedCoverageItems.size === 0) {
            summaryContainer.innerHTML =
                '<p class="empty-summary">尚未選擇任何保障項目</p>';
            return;
        }

        const summaryHtml = Array.from(this.selectedCoverageItems.entries())
            .map(
                ([key, item]) => `
            <div class="summary-item">
                <div class="summary-item-info">
                    <div class="summary-item-name">${item.name}</div>
                    <div class="summary-item-category">${item.category}</div>
                </div>
                <div class="summary-item-amount">${dataManager.formatCurrency(item.amount)} ${item.unit}</div>
                <button type="button" class="remove-summary-item" onclick="removeCoverageItem('${key}')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `,
            )
            .join("");

        summaryContainer.innerHTML = summaryHtml;
    }

    // 更新分類計數器
    updateCategoryCounters() {
        const categories = ["壽險", "意外", "醫療", "重疾"];

        categories.forEach((category) => {
            const count = Array.from(
                this.selectedCoverageItems.values(),
            ).filter((item) => item.category === category).length;

            const countElement = document.getElementById(
                `${
                    category === "壽險"
                        ? "life"
                        : category === "意外"
                          ? "accident"
                          : category === "醫療"
                            ? "medical"
                            : "critical"
                }-count`,
            );

            if (countElement) {
                countElement.textContent = count;
            }
        });
    }
}

// 全局函數 - 頁面導航
function showPage(pageId) {
    if (window.app) {
        window.app.showPage(pageId);
    }
}

// 全局函數 - 顯示保單表單
function showPolicyForm(policyId = null) {
    if (window.app) {
        window.app.showPolicyForm(policyId);
    }
}

// 全局函數 - 關閉保單表單
function closePolicyModal() {
    if (window.app) {
        window.app.closePolicyModal();
    }
}

// 全局函數 - 關閉保單詳情
function closePolicyDetailModal() {
    if (window.app) {
        window.app.closePolicyDetailModal();
    }
}

// 全局函數 - 步驟導航
function nextStep() {
    if (window.app) {
        window.app.nextStep();
    }
}

function prevStep() {
    if (window.app) {
        window.app.prevStep();
    }
}

// 全局函數 - 提交保單
function submitPolicy() {
    if (window.app) {
        window.app.submitPolicy();
    }
}

// 全局函數 - 表單相關
function toggleMainPolicy() {
    const contractType = document.getElementById("contractType");
    const mainPolicyRow = document.getElementById("main-policy-row");
    const linkedMainPolicy = document.getElementById("linkedMainPolicy");
    const agentNameMain = document.getElementById("agent-name-main");

    if (contractType && mainPolicyRow) {
        if (contractType.value === "rider") {
            mainPolicyRow.style.display = "block";
            linkedMainPolicy.required = true;
            if (agentNameMain) agentNameMain.style.display = "none";
        } else {
            mainPolicyRow.style.display = "none";
            linkedMainPolicy.required = false;
            linkedMainPolicy.value = "";
            if (agentNameMain) agentNameMain.style.display = "block";
        }
    }
}

function toggleCustomPayment() {
    const paymentPeriod = document.getElementById("paymentPeriod");
    const customPaymentPeriod = document.getElementById("customPaymentPeriod");

    if (paymentPeriod && customPaymentPeriod) {
        if (paymentPeriod.value === "custom") {
            customPaymentPeriod.style.display = "block";
            customPaymentPeriod.required = true;
        } else {
            customPaymentPeriod.style.display = "none";
            customPaymentPeriod.required = false;
            customPaymentPeriod.value = "";
        }
    }
}

function toggleCoveragePeriod() {
    const coveragePeriodType = document.getElementById("coveragePeriodType");
    const coveragePeriodValue = document.getElementById(
        "coverage-period-value",
    );
    const coveragePeriodLabel = document.getElementById(
        "coverage-period-label",
    );
    const valueInput = document.getElementById("coveragePeriodValue");

    if (coveragePeriodType && coveragePeriodValue) {
        if (coveragePeriodType.value === "lifetime") {
            coveragePeriodValue.style.display = "none";
            valueInput.required = false;
            valueInput.value = "";
        } else {
            coveragePeriodValue.style.display = "block";
            valueInput.required = true;

            if (coveragePeriodType.value === "years") {
                coveragePeriodLabel.textContent = "保障年期";
                valueInput.placeholder = "請輸入年數";
            } else if (coveragePeriodType.value === "age") {
                coveragePeriodLabel.textContent = "保障至幾歲";
                valueInput.placeholder = "請輸入歲數";
            }
        }
    }
}

function loadSavedPerson() {
    const select = document.getElementById("savedPersons");
    if (!select || !select.value) return;

    const savedPersons = dataManager.getAllSavedPersons();
    const person = savedPersons.find((p) => p.id === select.value);

    if (person) {
        document.getElementById("insuredName").value = person.name || "";
        document.getElementById("insuredIdNumber").value =
            person.idNumber || "";
        document.getElementById("insuredBirthday").value =
            person.birthday || "";
        document.getElementById("insuredGender").value = person.gender || "";
        document.getElementById("insuredPhone").value = person.phone || "";
        document.getElementById("insuredAddress").value = person.address || "";
    }
}

function saveCurrentPerson() {
    const personData = {
        name: document.getElementById("insuredName").value.trim(),
        idNumber: document.getElementById("insuredIdNumber").value.trim(),
        birthday: document.getElementById("insuredBirthday").value,
        gender: document.getElementById("insuredGender").value,
        phone: document.getElementById("insuredPhone").value.trim(),
        address: document.getElementById("insuredAddress").value.trim(),
    };

    if (!personData.name) {
        window.app.showMessage("請先填寫被保險人姓名", "error");
        return;
    }

    if (dataManager.savePerson(personData)) {
        window.app.showMessage("被保險人資料儲存成功", "success");
        window.app.loadSavedPersons();
    } else {
        window.app.showMessage("儲存失敗", "error");
    }
}

function copySameAsInsured() {
    const checkbox = document.getElementById("sameAsInsured");
    const proposerName = document.getElementById("proposerName");
    const insuredName = document.getElementById("insuredName");

    if (checkbox && checkbox.checked && insuredName && proposerName) {
        proposerName.value = insuredName.value;
    } else if (proposerName) {
        proposerName.value = "";
    }
}

// 受益人相關函數
function updateBeneficiaryType() {
    const type = document.querySelector(
        'input[name="beneficiaryType"]:checked',
    ).value;

    document.querySelectorAll(".beneficiary-item").forEach((item, index) => {
        const percentageInput = item.querySelector(
            '[name^="beneficiary_percentage"]',
        );
        const priorityInput = item.querySelector(
            '[name^="beneficiary_priority"]',
        );

        if (type === "equal") {
            percentageInput.style.display = "none";
            percentageInput.required = false;
            priorityInput.style.display = "none";
            priorityInput.required = false;
        } else {
            percentageInput.style.display = "block";
            percentageInput.required = true;
            priorityInput.style.display = "block";
            priorityInput.required = true;
        }
    });
}

function addBeneficiary(beneficiaryData = null) {
    const container = document.getElementById("beneficiaries-list");
    if (!container) return;

    window.app.beneficiaryCount++;
    const index = window.app.beneficiaryCount;

    const beneficiaryHtml = `
        <div class="beneficiary-item">
            <div class="beneficiary-header">
                <span class="beneficiary-title">受益人 ${index}</span>
                <button type="button" class="remove-beneficiary" onclick="removeBeneficiary(this)">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>姓名 *</label>
                    <input type="text" name="beneficiary_name_${index}" required 
                           value="${beneficiaryData ? beneficiaryData.name : ""}" 
                           placeholder="請輸入受益人姓名">
                </div>
                <div class="form-group">
                    <label>關係</label>
                    <select name="beneficiary_relationship_${index}">
                        <option value="">請選擇關係</option>
                        <option value="配偶" ${beneficiaryData && beneficiaryData.relationship === "配偶" ? "selected" : ""}>配偶</option>
                        <option value="子女" ${beneficiaryData && beneficiaryData.relationship === "子女" ? "selected" : ""}>子女</option>
                        <option value="父母" ${beneficiaryData && beneficiaryData.relationship === "父母" ? "selected" : ""}>父母</option>
                        <option value="兄弟姊妹" ${beneficiaryData && beneficiaryData.relationship === "兄弟姊妹" ? "selected" : ""}>兄弟姊妹</option>
                        <option value="其他" ${beneficiaryData && beneficiaryData.relationship === "其他" ? "selected" : ""}>其他</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>身分證字號</label>
                    <input type="text" name="beneficiary_idNumber_${index}" 
                           value="${beneficiaryData ? beneficiaryData.idNumber || "" : ""}" 
                           placeholder="請輸入身分證字號">
                </div>
                <div class="form-group">
                    <label>比例 (%)</label>
                    <input type="number" name="beneficiary_percentage_${index}" min="0" max="100" 
                           value="${beneficiaryData ? beneficiaryData.percentage || "" : ""}" 
                           placeholder="請輸入比例">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>順位</label>
                    <input type="number" name="beneficiary_priority_${index}" min="1" 
                           value="${beneficiaryData ? beneficiaryData.priority || index : index}" 
                           placeholder="請輸入順位">
                </div>
            </div>
        </div>
    `;

    container.insertAdjacentHTML("beforeend", beneficiaryHtml);
    updateBeneficiaryType();
}

function removeBeneficiary(button) {
    const item = button.closest(".beneficiary-item");
    if (item) {
        item.remove();
    }

    // 重新編號受益人
    const items = document.querySelectorAll(".beneficiary-item");
    items.forEach((item, index) => {
        const title = item.querySelector(".beneficiary-title");
        if (title) {
            title.textContent = `受益人 ${index + 1}`;
        }
    });
}

// 保障項目相關函數
function toggleCategory(categoryName) {
    const category = document.querySelector(
        `[data-category="${categoryName}"]`,
    );
    if (category) {
        category.classList.toggle("expanded");
    }
}

function updateCoverageItem(input) {
    try {
        const category = input.dataset.category;
        const itemName = input.dataset.item;
        const unit = input.dataset.unit;
        const amount = parseFloat(input.value) || 0;
        const key = `${category}_${itemName}`;

        if (amount > 0) {
            window.app.selectedCoverageItems.set(key, {
                category,
                name: itemName,
                amount,
                unit,
            });
        } else {
            window.app.selectedCoverageItems.delete(key);
        }

        window.app.updateCoverageSummary();
        window.app.updateCategoryCounters();
    } catch (error) {
        console.error("更新保障項目時發生錯誤:", error);
        window.app.showMessage("更新保障項目時發生錯誤，請檢查輸入。", "error");
    }
}

function addCustomItem() {
    const nameInput = document.getElementById("customItemName");
    const amountInput = document.getElementById("customItemAmount");
    const unitSelect = document.getElementById("customItemUnit");

    const name = nameInput.value.trim();
    const amount = parseFloat(amountInput.value) || 0;
    const unit = unitSelect.value;

    if (!name || amount <= 0) {
        window.app.showMessage("請填寫項目名稱和金額", "error");
        return;
    }

    const key = `自訂_${name}`;
    window.app.selectedCoverageItems.set(key, {
        category: "自訂",
        name,
        amount,
        unit,
    });

    // 清空輸入框
    nameInput.value = "";
    amountInput.value = "";
    unitSelect.value = "元";

    window.app.updateCoverageSummary();
    window.app.updateCategoryCounters();
}

function removeCoverageItem(key) {
    window.app.selectedCoverageItems.delete(key);

    // 清空對應的輸入框
    const [category, itemName] = key.split("_");
    const input = document.querySelector(
        `input[data-category="${category}"][data-item="${itemName}"]`,
    );
    if (input) {
        input.value = "";
    }

    window.app.updateCoverageSummary();
    window.app.updateCategoryCounters();
}

// 保單詳情相關函數
function showPolicyDetail(policyId) {
    const policy = dataManager.getPolicyById(policyId);
    if (!policy) {
        window.app.showMessage("找不到保單資料", "error");
        return;
    }

    const content = document.getElementById("policy-detail-content");
    if (!content) return;

    const status = window.app.getPolicyStatus(policy);
    const coverageEndDate = dataManager.calculateCoverageEndDate(policy);

    content.innerHTML = `
        <div class="policy-detail-sections">
            <div class="detail-section">
                <h4>基本資訊</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <span class="label">保險公司:</span>
                        <span class="value">${policy.company}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">保單名稱:</span>
                        <span class="value">${policy.policyName}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">保單號碼:</span>
                        <span class="value">${policy.policyNumber}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">契約類型:</span>
                        <span class="value">${policy.contractType === "main" ? "主約" : "附約"}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">保單狀態:</span>
                        <span class="value status-${status.toLowerCase()}">${status}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">生效日期:</span>
                        <span class="value">${dataManager.formatDate(policy.effectiveDate)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">保障金額:</span>
                        <span class="value">${dataManager.formatCurrency(policy.coverageAmount)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">年繳保費:</span>
                        <span class="value">${dataManager.formatCurrency(policy.annualPremium)}</span>
                    </div>
                </div>
            </div>

            <div class="detail-section">
                <h4>被保險人資訊</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <span class="label">姓名:</span>
                        <span class="value">${policy.insuredName}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">生日:</span>
                        <span class="value">${dataManager.formatDate(policy.insuredBirthday)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">性別:</span>
                        <span class="value">${policy.insuredGender}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">要保人:</span>
                        <span class="value">${policy.proposerName}</span>
                    </div>
                </div>
            </div>

            ${
                policy.beneficiaries && policy.beneficiaries.list
                    ? `
            <div class="detail-section">
                <h4>受益人資訊</h4>
                <div class="beneficiaries-list">
                    ${policy.beneficiaries.list
                        .map(
                            (beneficiary, index) => `
                        <div class="beneficiary-detail">
                            <span class="beneficiary-name">${beneficiary.name}</span>
                            <span class="beneficiary-relationship">${beneficiary.relationship || "未指定"}</span>
                            <span class="beneficiary-percentage">${beneficiary.percentage}%</span>
                        </div>
                    `,
                        )
                        .join("")}
                </div>
            </div>
            `
                    : ""
            }

            ${
                policy.coverageItems && policy.coverageItems.length > 0
                    ? `
            <div class="detail-section">
                <h4>保障項目</h4>
                <div class="coverage-items-list">
                    ${policy.coverageItems
                        .map(
                            (item) => `
                        <div class="coverage-detail">
                            <span class="coverage-name">${item.name}</span>
                            <span class="coverage-amount">${dataManager.formatCurrency(item.amount)} ${item.unit}</span>
                            <span class="coverage-category">${item.category}</span>
                        </div>
                    `,
                        )
                        .join("")}
                </div>
            </div>
            `
                    : ""
            }
        </div>
    `;

    // 設置編輯和刪除按鈕的政策ID
    window.currentDetailPolicyId = policyId;

    window.app.showModal("policy-detail-modal");
}

function editPolicy() {
    if (window.currentDetailPolicyId) {
        window.app.closePolicyDetailModal();
        window.app.showPolicyForm(window.currentDetailPolicyId);
    }
}

function deletePolicy() {
    if (!window.currentDetailPolicyId) return;

    if (confirm("確定要刪除這張保單嗎？此操作無法復原。")) {
        if (dataManager.deletePolicy(window.currentDetailPolicyId)) {
            window.app.showMessage("保單刪除成功", "success");
            window.app.closePolicyDetailModal();
            window.app.loadDashboardData();
            window.app.loadPoliciesData();
        } else {
            window.app.showMessage("刪除失敗", "error");
        }
    }
}

// 初始化應用程式
window.app = new InsurancePolicyApp();
