// 資料管理器
class DataManager {
    constructor() {
        this.storageKeys = {
            policies: "insurance_policies",
            persons: "saved_persons",
            settings: "app_settings",
        };

        this.init();
    }

    init() {
        console.log("初始化資料管理器...");

        // 確保本地存儲中有基本結構
        if (!localStorage.getItem(this.storageKeys.policies)) {
            localStorage.setItem(this.storageKeys.policies, JSON.stringify([]));
        }

        if (!localStorage.getItem(this.storageKeys.persons)) {
            localStorage.setItem(this.storageKeys.persons, JSON.stringify([]));
        }

        console.log("資料管理器初始化完成");
    }

    // 保單相關方法
    getAllPolicies() {
        try {
            const policies = JSON.parse(
                localStorage.getItem(this.storageKeys.policies) || "[]",
            );
            return policies.sort(
                (a, b) =>
                    new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
            );
        } catch (error) {
            console.error("獲取保單列表失敗:", error);
            return [];
        }
    }

    getPolicyById(id) {
        try {
            const policies = this.getAllPolicies();
            return policies.find((policy) => policy.id === id);
        } catch (error) {
            console.error("獲取保單失敗:", error);
            return null;
        }
    }

    getMainPolicies() {
        try {
            const policies = this.getAllPolicies();
            return policies.filter((policy) => policy.contractType === "main");
        } catch (error) {
            console.error("獲取主約保單失敗:", error);
            return [];
        }
    }

    savePolicy(policyData) {
        try {
            console.log("保存保單數據:", policyData);

            const policies = this.getAllPolicies();
            const now = new Date().toISOString();

            if (policyData.id) {
                // 更新現有保單
                const index = policies.findIndex((p) => p.id === policyData.id);
                if (index !== -1) {
                    policies[index] = {
                        ...policyData,
                        updatedAt: now,
                    };
                } else {
                    console.error("找不到要更新的保單");
                    return false;
                }
            } else {
                // 新增保單
                const newPolicy = {
                    ...policyData,
                    id: this.generateId(),
                    createdAt: now,
                    updatedAt: now,
                };
                policies.push(newPolicy);
            }

            localStorage.setItem(
                this.storageKeys.policies,
                JSON.stringify(policies),
            );
            console.log("保單保存成功");
            return true;
        } catch (error) {
            console.error("保存保單失敗:", error);
            return false;
        }
    }

    deletePolicy(id) {
        try {
            const policies = this.getAllPolicies();
            const filteredPolicies = policies.filter(
                (policy) => policy.id !== id,
            );

            if (filteredPolicies.length === policies.length) {
                console.error("找不到要刪除的保單");
                return false;
            }

            localStorage.setItem(
                this.storageKeys.policies,
                JSON.stringify(filteredPolicies),
            );
            console.log("保單刪除成功");
            return true;
        } catch (error) {
            console.error("刪除保單失敗:", error);
            return false;
        }
    }

    validatePolicyData(data) {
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

        for (const field of requiredFields) {
            if (
                !data[field] ||
                (typeof data[field] === "string" && !data[field].trim())
            ) {
                return {
                    valid: false,
                    message: `請填寫必填欄位: ${field}`,
                };
            }
        }

        // 驗證附約必須有主約
        if (data.contractType === "rider" && !data.linkedMainPolicyId) {
            return {
                valid: false,
                message: "附約必須選擇關聯的主約保單",
            };
        }

        // 驗證受益人
        if (
            !data.beneficiaries ||
            !data.beneficiaries.list ||
            data.beneficiaries.list.length === 0
        ) {
            return {
                valid: false,
                message: "請至少添加一位受益人",
            };
        }

        // 驗證受益人比例
        if (data.beneficiaries.type === "priority") {
            const totalPercentage = data.beneficiaries.list.reduce(
                (sum, b) => sum + (b.percentage || 0),
                0,
            );
            if (totalPercentage !== 100) {
                return {
                    valid: false,
                    message: "受益人比例總和必須等於100%",
                };
            }
        }

        return { valid: true };
    }

    // 人員相關方法
    getAllSavedPersons() {
        try {
            return JSON.parse(
                localStorage.getItem(this.storageKeys.persons) || "[]",
            );
        } catch (error) {
            console.error("獲取已保存人員失敗:", error);
            return [];
        }
    }

    savePerson(personData) {
        try {
            if (!personData.name || !personData.name.trim()) {
                return false;
            }

            const persons = this.getAllSavedPersons();
            const existingIndex = persons.findIndex(
                (p) =>
                    p.name === personData.name &&
                    p.idNumber === personData.idNumber,
            );

            const person = {
                ...personData,
                id:
                    existingIndex !== -1
                        ? persons[existingIndex].id
                        : this.generateId(),
                updatedAt: new Date().toISOString(),
            };

            if (existingIndex !== -1) {
                persons[existingIndex] = person;
            } else {
                person.createdAt = new Date().toISOString();
                persons.push(person);
            }

            localStorage.setItem(
                this.storageKeys.persons,
                JSON.stringify(persons),
            );
            return true;
        } catch (error) {
            console.error("保存人員資料失敗:", error);
            return false;
        }
    }

    // 統計相關方法
    getDashboardStats() {
        try {
            const policies = this.getAllPolicies();
            const now = new Date();

            let totalCoverage = 0;
            let activePolicies = 0;
            let expiringSoon = 0;

            policies.forEach((policy) => {
                const effectiveDate = new Date(policy.effectiveDate);
                const coverageEndDate = this.calculateCoverageEndDate(policy);

                // 計算總保障金額
                totalCoverage += policy.coverageAmount || 0;

                // 計算有效保單
                if (
                    now >= effectiveDate &&
                    (!coverageEndDate || now <= coverageEndDate)
                ) {
                    activePolicies++;
                }

                // 計算即將到期（30天內）
                if (coverageEndDate) {
                    const daysUntilExpiry = Math.ceil(
                        (coverageEndDate - now) / (1000 * 60 * 60 * 24),
                    );
                    if (daysUntilExpiry > 0 && daysUntilExpiry <= 30) {
                        expiringSoon++;
                    }
                }
            });

            return {
                totalPolicies: policies.length,
                totalCoverage,
                activePolicies,
                expiringSoon,
            };
        } catch (error) {
            console.error("獲取儀表板統計失敗:", error);
            return {
                totalPolicies: 0,
                totalCoverage: 0,
                activePolicies: 0,
                expiringSoon: 0,
            };
        }
    }

    getCoverageSummary() {
        try {
            const policies = this.getAllPolicies();
            const summary = {};

            policies.forEach((policy) => {
                if (
                    policy.coverageItems &&
                    Array.isArray(policy.coverageItems)
                ) {
                    policy.coverageItems.forEach((item) => {
                        if (!summary[item.category]) {
                            summary[item.category] = {
                                count: 0,
                                totalAmount: 0,
                            };
                        }
                        summary[item.category].count++;
                        summary[item.category].totalAmount += item.amount || 0;
                    });
                }
            });

            return summary;
        } catch (error) {
            console.error("獲取保障摘要失敗:", error);
            return {};
        }
    }

    // 工具方法
    calculateCoverageEndDate(policy) {
        try {
            if (!policy.effectiveDate) return null;

            const effectiveDate = new Date(policy.effectiveDate);

            if (policy.coveragePeriodType === "lifetime") {
                return null; // 終身保障
            } else if (
                policy.coveragePeriodType === "years" &&
                policy.coveragePeriodValue
            ) {
                const endDate = new Date(effectiveDate);
                endDate.setFullYear(
                    endDate.getFullYear() + policy.coveragePeriodValue,
                );
                return endDate;
            } else if (
                policy.coveragePeriodType === "age" &&
                policy.coveragePeriodValue &&
                policy.insuredBirthday
            ) {
                const birthDate = new Date(policy.insuredBirthday);
                const endDate = new Date(birthDate);
                endDate.setFullYear(
                    endDate.getFullYear() + policy.coveragePeriodValue,
                );
                return endDate;
            }

            return null;
        } catch (error) {
            console.error("計算保障結束日期失敗:", error);
            return null;
        }
    }

    formatCurrency(amount) {
        try {
            if (typeof amount !== "number") {
                amount = parseFloat(amount) || 0;
            }
            return new Intl.NumberFormat("zh-TW", {
                style: "currency",
                currency: "TWD",
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
            }).format(amount);
        } catch (error) {
            return `$${amount || 0}`;
        }
    }

    formatDate(dateString) {
        try {
            if (!dateString) return "";
            const date = new Date(dateString);
            return date.toLocaleDateString("zh-TW", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
            });
        } catch (error) {
            return dateString;
        }
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 資料匯出/匯入
    exportData() {
        try {
            const data = {
                policies: this.getAllPolicies(),
                persons: this.getAllSavedPersons(),
                exportDate: new Date().toISOString(),
                version: "1.0",
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], {
                type: "application/json",
            });

            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `保單資料_${new Date().toISOString().split("T")[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            return true;
        } catch (error) {
            console.error("匯出資料失敗:", error);
            return false;
        }
    }

    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);

            if (data.policies && Array.isArray(data.policies)) {
                localStorage.setItem(
                    this.storageKeys.policies,
                    JSON.stringify(data.policies),
                );
            }

            if (data.persons && Array.isArray(data.persons)) {
                localStorage.setItem(
                    this.storageKeys.persons,
                    JSON.stringify(data.persons),
                );
            }

            return true;
        } catch (error) {
            console.error("匯入資料失敗:", error);
            return false;
        }
    }

    // 清除所有資料
    clearAllData() {
        try {
            localStorage.removeItem(this.storageKeys.policies);
            localStorage.removeItem(this.storageKeys.persons);
            localStorage.removeItem(this.storageKeys.settings);
            this.init();
            return true;
        } catch (error) {
            console.error("清除資料失敗:", error);
            return false;
        }
    }
}

// 創建全局資料管理器實例
const dataManager = new DataManager();

// 匯出給其他模組使用
if (typeof module !== "undefined" && module.exports) {
    module.exports = DataManager;
}
