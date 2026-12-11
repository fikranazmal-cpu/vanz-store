import type { Config } from "tailwindcss";
export default { content: ["./app/**/*.{js,ts,jsx,tsx,mdx}","./components/**/*.{js,ts,jsx,tsx,mdx}"], theme: { extend: { colors: { gold:"#D9A52E", cream:"#FFF8E9", ink:"#302819" } } }, plugins: [] } satisfies Config;
