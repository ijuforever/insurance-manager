import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        // 溫馨圓角設計
        "warm-xs": "var(--radius-xs)", // 6px - 小元件
        "warm-sm": "var(--radius-sm)", // 8px - 輸入框
        "warm-md": "var(--radius-md)", // 12px - 按鈕
        "warm-lg": "var(--radius-lg)", // 16px - 大卡片
        "warm-xl": "var(--radius-xl)", // 20px - 特殊用途
        // 保留舊版兼容
        "flat": "0.5rem", // 8px
        "flat-lg": "0.75rem", // 12px
      },
      colors: {
        // Shadcn/ui 兼容色彩
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
          "6": "var(--chart-6)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        // 溫馨配色系統
        warm: {
          primary: "var(--primary-color)",
          "primary-light": "var(--primary-light)",
          "primary-lighter": "var(--primary-lighter)",
          "primary-dark": "var(--primary-dark)",
          "primary-ultra-light": "var(--primary-ultra-light)",
          yellow: "var(--accent-yellow)",
          red: "var(--accent-red)",
          link: "var(--link-color)",
          success: "var(--success-color)",
          warning: "var(--warning-color)",
          danger: "var(--danger-color)",
          info: "var(--info-color)",
        },
        text: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          light: "var(--text-light)",
        },
        bg: {
          primary: "var(--bg-primary)",
          secondary: "var(--bg-secondary)",
          card: "var(--bg-card)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        serif: ["var(--font-serif)"],
        mono: ["var(--font-mono)"],
        // 溫馨字體系統
        heading: ["var(--font-heading)"],
        body: ["var(--font-body)"],
        numbers: ["var(--font-mono)"],
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
      // 溫馨設計陰影配置
      boxShadow: {
        // 保留無陰影選項
        'none': 'none',
        'inner': 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
        // 溫和陰影系統
        'warm-soft': 'var(--shadow-soft)',
        'warm-medium': 'var(--shadow-medium)', 
        'warm-card': 'var(--shadow-card)',
        // 預設使用溫和陰影
        'DEFAULT': 'var(--shadow-soft)',
        'sm': 'var(--shadow-soft)',
        'md': 'var(--shadow-medium)',
        'lg': 'var(--shadow-card)',
        'xl': '0 20px 25px -5px rgba(0, 105, 146, 0.1), 0 10px 10px -5px rgba(0, 105, 146, 0.04)',
        '2xl': '0 25px 50px -12px rgba(0, 105, 146, 0.25)',
      },
      // 添加間距系統
      spacing: {
        'warm-xs': 'var(--spacing-xs)',
        'warm-sm': 'var(--spacing-sm)', 
        'warm-md': 'var(--spacing-md)',
        'warm-lg': 'var(--spacing-lg)',
        'warm-xl': 'var(--spacing-xl)',
        'warm-2xl': 'var(--spacing-2xl)',
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
